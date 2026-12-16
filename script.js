const bgTextInput = document.getElementById('bgText');
const bottomTextInput = document.getElementById('bottomText');
const customImageInput = document.getElementById('customImage');
const fileLabel = document.getElementById('fileLabel');
const resetImageBtn = document.getElementById('resetImageBtn');
const qualitySelect = document.getElementById('qualitySelect');
const downloadBtn = document.getElementById('downloadBtn');
const canvas = document.getElementById('logoCanvas');
const ctx = canvas.getContext('2d');

let customSilhouetteCanvas = null;

// Встроенный векторный силуэт палочника (кузнечика) как на референсе
const defaultInsectSVG = `
<svg xmlns="http://w3.org" viewBox="0 0 500 320">
  <g fill="none" stroke="#FFFFFF" stroke-linecap="round" stroke-linejoin="round">
    <!-- Усики -->
    <path d="M 115 95 L 42 74" stroke-width="5"/>
    <path d="M 118 98 L 48 88" stroke-width="4.5"/>
    <!-- Голова и передняя часть туловища -->
    <path d="M 112 97 L 136 105 L 222 146" stroke-width="11"/>
    <!-- Брюшко -->
    <path d="M 222 146 Q 315 162 415 170" stroke-width="14"/>
    <ellipse cx="325" cy="159" rx="75" ry="9" transform="rotate(8 325 159)" fill="#FFFFFF" stroke="none"/>
    <!-- Передняя нога -->
    <path d="M 155 115 L 122 152 L 94 218" stroke-width="6"/>
    <!-- Средняя нога -->
    <path d="M 218 145 L 195 190 L 182 252" stroke-width="6"/>
    <path d="M 235 148 L 258 188 L 252 246" stroke-width="5.5"/>
    <!-- Задняя длинная прыгательная нога -->
    <path d="M 268 152 L 348 64 L 386 205 L 402 222" stroke-width="7"/>
    <path d="M 285 155 L 330 92 L 352 214" stroke-width="5.5"/>
  </g>
</svg>
`;

let defaultSilhouetteImg = new Image();
defaultSilhouetteImg.onload = () => renderLogo(canvas, 1000);
defaultSilhouetteImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(defaultInsectSVG);

// Превращаем загруженную картинку в чисто белый силуэт на прозрачном фоне
function convertImageToWhiteSilhouette(img) {
  const offCanvas = document.createElement('canvas');
  offCanvas.width = img.naturalWidth || img.width;
  offCanvas.height = img.naturalHeight || img.height;
  const offCtx = offCanvas.getContext('2d');

  offCtx.drawImage(img, 0, 0);
  const imageData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);
  const data = imageData.data;

  // Заменяем RGB каждого пикселя на белый (255, 255, 255), сохраняя альфа-канал (прозрачность)
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 15) {
      data[i] = 255;     // R
      data[i + 1] = 255; // G
      data[i + 2] = 255; // B
    } else {
      data[i + 3] = 0;
    }
  }

  offCtx.putImageData(imageData, 0, 0);
  return offCanvas;
}

// Главная функция отрисовки логотипа в любом разрешении
function renderLogo(targetCanvas, size) {
  const c = targetCanvas.getContext('2d');
  targetCanvas.width = size;
  targetCanvas.height = size;

  const fontStack = "'Archivo Black', 'Arial Black', Impact, sans-serif";
  const topAreaHeight = size * 0.775;
  const bottomAreaHeight = size - topAreaHeight;

  // 1. Базовый фон (почти чёрный как на оригинале)
  c.fillStyle = '#111111';
  c.fillRect(0, 0, size, size);

  // 2. Верхняя зона с диагональным серым текстом
  c.save();
  c.beginPath();
  c.rect(0, 0, size, topAreaHeight);
  c.clip();

  const rawBgText = (bgTextInput.value || ' ').toUpperCase();
  const bgPhrase = rawBgText.trim() ? `${rawBgText.trim()}   ` : '';

  if (bgPhrase) {
    c.save();
    c.translate(size / 2, topAreaHeight / 2);
    c.rotate((-28 * Math.PI) / 180);

    const bgFontSize = Math.round(size * 0.088);
    c.font = `900 ${bgFontSize}px ${fontStack}`;
    c.fillStyle = '#474747';
    c.textBaseline = 'middle';

    const repeatedLine = bgPhrase.repeat(12);
    const lineHeight = bgFontSize * 1.08;
    const span = size * 1.6;

    for (let y = -span; y <= span; y += lineHeight) {
      const offset = (Math.round(y / lineHeight) % 2) * (bgFontSize * 1.4);
      c.fillText(repeatedLine, -span + offset, y);
    }
    c.restore();
  }

  // 3. Центральный белый силуэт (пользовательский или стандартный)
  const activeSource = customSilhouetteCanvas || defaultSilhouetteImg;
  if (activeSource && (activeSource.width > 0 || activeSource.naturalWidth > 0)) {
    const srcW = activeSource.width || activeSource.naturalWidth;
    const srcH = activeSource.height || activeSource.naturalHeight;

    const maxBoxW = size * 0.84;
    const maxBoxH = topAreaHeight * 0.86;
    const scale = Math.min(maxBoxW / srcW, maxBoxH / srcH);

    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const drawX = (size - drawW) / 2;
    const drawY = (topAreaHeight - drawH) / 2 + size * 0.02;

    c.save();
    // Лёгкое сглаживание контура под эффект трафаретной печати
    c.filter = `blur(${Math.max(0.5, size * 0.0008)}px)`;
    c.drawImage(activeSource, drawX, drawY, drawW, drawH);
    c.restore();
  }

  // 4. Значок TM в правом верхнем углу
  const tmSize = Math.round(size * 0.068);
  c.font = `900 ${tmSize}px ${fontStack}`;
  c.fillStyle = '#FFFFFF';
  c.textAlign = 'right';
  c.textBaseline = 'top';
  c.fillText('TM', size * 0.96, size * 0.032);

  c.restore();

  // 5. Нижняя чёрная плашка с белым главным текстом
  c.fillStyle = '#0D0D0D';
  c.fillRect(0, topAreaHeight, size, bottomAreaHeight);

  const bottomText = (bottomTextInput.value || '').toUpperCase().trim();
  if (bottomText) {
    c.save();
    const targetWidth = size * 0.91;
    let bottomFontSize = Math.round(bottomAreaHeight * 0.82);

    c.font = `900 ${bottomFontSize}px ${fontStack}`;
    const measuredWidth = c.measureText(bottomText).width;

    // Сжимаем по горизонтали или уменьшаем кегль, если текст длинный
    let scaleX = 1;
    if (measuredWidth > targetWidth) {
      scaleX = Math.max(0.62, targetWidth / measuredWidth);
      if (measuredWidth * scaleX > targetWidth) {
        bottomFontSize = Math.floor(bottomFontSize * (targetWidth / (measuredWidth * scaleX)));
      }
    }

    c.translate(size / 2, topAreaHeight + bottomAreaHeight * 0.54);
    c.scale(scaleX, 1.06);

    c.font = `900 ${bottomFontSize}px ${fontStack}`;
    c.fillStyle = '#FFFFFF';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.filter = `blur(${Math.max(0.4, size * 0.0006)}px)`;
    c.fillText(bottomText, 0, 0);
    c.restore();
  }

  // 6. Тонкая внешняя рамка как на оригинале
  c.strokeStyle = '#262626';
  c.lineWidth = Math.max(2, size * 0.012);
  c.strokeRect(0, 0, size, size);
}

// Мгновенная перерисовка при вводе текста
bgTextInput.addEventListener('input', () => renderLogo(canvas, 1000));
bottomTextInput.addEventListener('input', () => renderLogo(canvas, 1000));

// Загрузка пользовательской PNG-картинки
customImageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      customSilhouetteCanvas = convertImageToWhiteSilhouette(img);
      fileLabel.textContent = file.name.toUpperCase();
      resetImageBtn.hidden = false;
      renderLogo(canvas, 1000);
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

// Сброс картинки обратно на кузнечика
resetImageBtn.addEventListener('click', () => {
  customSilhouetteCanvas = null;
  customImageInput.value = '';
  fileLabel.textContent = 'ВЫБРАТЬ PNG НА ПРОЗРАЧНОМ ФОНЕ';
  resetImageBtn.hidden = true;
  renderLogo(canvas, 1000);
});

// Скачивание логотипа в выбранном разрешении
downloadBtn.addEventListener('click', () => {
  const exportSize = parseInt(qualitySelect.value, 10) || 1000;
  const exportCanvas = document.createElement('canvas');
  renderLogo(exportCanvas, exportSize);

  const fileNameSlug = (bottomTextInput.value || 'onda-logo')
    .trim()
    .toLowerCase()
    .replace(/[^a-zа-я0-9_-]+/gi, '_');

  const link = document.createElement('a');
  link.download = `${fileNameSlug}_${exportSize}px.png`;
  link.href = exportCanvas.toDataURL('image/png');
  link.click();
});

// Первичный рендер после загрузки шрифтов
document.fonts.ready.then(() => {
  renderLogo(canvas, 1000);
});
