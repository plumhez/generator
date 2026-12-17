const bgTextInput = document.getElementById('bgText');
const bottomTextInput = document.getElementById('bottomText');
const customImageInput = document.getElementById('customImage');
const fileLabel = document.getElementById('fileLabel');
const resetImageBtn = document.getElementById('resetImageBtn');
const qualitySelect = document.getElementById('qualitySelect');
const downloadBtn = document.getElementById('downloadBtn');
const canvas = document.getElementById('logoCanvas');
const presetBtns = document.querySelectorAll('.preset-btn');
const fontStatusCaption = document.getElementById('fontStatusCaption');

const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const doneModalBtn = document.getElementById('doneModalBtn');
const resetAdvancedBtn = document.getElementById('resetAdvancedBtn');
const advancedModal = document.getElementById('advancedModal');

const canvasBgPicker = document.getElementById('canvasBgPicker');
const canvasBgHex = document.getElementById('canvasBgHex');
const bgSwatches = document.querySelectorAll('.bg-swatch');
const transparentBgCheckbox = document.getElementById('transparentBgCheckbox');

const fontBoldSlider = document.getElementById('fontBoldSlider');
const bgWidthSlider = document.getElementById('bgWidthSlider');
const bottomWidthSlider = document.getElementById('bottomWidthSlider');
const tmWidthSlider = document.getElementById('tmWidthSlider');
const vintageBlurSlider = document.getElementById('vintageBlurSlider');
const showTmCheckbox = document.getElementById('showTmCheckbox');
const bgShadeSlider = document.getElementById('bgShadeSlider');
const fgColorPicker = document.getElementById('fgColorPicker');
const fgSwatches = document.querySelectorAll('.fg-swatch');

const fontBoldVal = document.getElementById('fontBoldVal');
const bgWidthVal = document.getElementById('bgWidthVal');
const bottomWidthVal = document.getElementById('bottomWidthVal');
const tmWidthVal = document.getElementById('tmWidthVal');
const vintageBlurVal = document.getElementById('vintageBlurVal');
const bgShadeVal = document.getElementById('bgShadeVal');
const fgColorHex = document.getElementById('fgColorHex');

const defaultState = {
  canvasBg: '#201E1F',
  transparentBg: false,
  fontBold: 100,
  bgWidth: 100,
  bottomWidth: 148,
  tmWidth: 115,
  vintageBlur: 25,
  showTm: true,
  bgShade: 38,
  fgColor: '#FFFFFF'
};

let state = { ...defaultState };
let activePreset = 'none';
let rawCustomImg = null;
let loadedFontName = null;

async function initCustomFont() {
  const candidates = ['./impact2.ttf', './Impact2.ttf', './IMPACT2.TTF'];
  for (const url of candidates) {
    try {
      const face = new FontFace('CustomOndaFont', `url('${url}')`);
      const loaded = await face.load();
      document.fonts.add(loaded);
      loadedFontName = 'CustomOndaFont';
      if (fontStatusCaption) {
        fontStatusCaption.textContent = 'ПРЕДПРОСМОТР // ФОРМАТ 1:1 // ШРИФТ: IMPACT2.TTF';
      }
      renderLogo(canvas, 1000);
      return;
    } catch (err) {
      // пробуем следующий вариант
    }
  }
  if (fontStatusCaption) {
    fontStatusCaption.textContent = 'ПРЕДПРОСМОТР // ФОРМАТ 1:1 // ШРИФТ: СИСТЕМНЫЙ';
  }
  renderLogo(canvas, 1000);
}

const skullImg = new Image();
skullImg.onload = () => {
  if (activePreset === 'skull' && !rawCustomImg) renderLogo(canvas, 1000);
};
skullImg.src = 'onda.png';

const insectSVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 320">
  <g fill="none" stroke="#FFFFFF" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 115 95 L 42 74" stroke-width="5"/>
    <path d="M 118 98 L 48 88" stroke-width="4.5"/>
    <path d="M 112 97 L 136 105 L 222 146" stroke-width="11"/>
    <path d="M 222 146 Q 315 162 415 170" stroke-width="14"/>
    <ellipse cx="325" cy="159" rx="75" ry="9" transform="rotate(8 325 159)" fill="#FFFFFF" stroke="none"/>
    <path d="M 155 115 L 122 152 L 94 218" stroke-width="6"/>
    <path d="M 218 145 L 195 190 L 182 252" stroke-width="6"/>
    <path d="M 235 148 L 258 188 L 252 246" stroke-width="5.5"/>
    <path d="M 268 152 L 348 64 L 386 205 L 402 222" stroke-width="7"/>
    <path d="M 285 155 L 330 92 L 352 214" stroke-width="5.5"/>
  </g>
</svg>
`;

const insectImg = new Image();
insectImg.onload = () => {
  if (activePreset === 'insect' && !rawCustomImg) renderLogo(canvas, 1000);
};
insectImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(insectSVG);

function hexToRgb(hex) {
  const cleanHex = hex.replace('#', '');
  const num = parseInt(cleanHex, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function createTintedSilhouette(img, hexColor) {
  const offCanvas = document.createElement('canvas');
  const w = img.naturalWidth || img.width || 500;
  const h = img.naturalHeight || img.height || 500;
  offCanvas.width = w;
  offCanvas.height = h;
  const offCtx = offCanvas.getContext('2d');

  offCtx.drawImage(img, 0, 0, w, h);
  try {
    const imageData = offCtx.getImageData(0, 0, w, h);
    const data = imageData.data;
    const { r, g, b } = hexToRgb(hexColor);

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 15) {
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
      } else {
        data[i + 3] = 0;
      }
    }
    offCtx.putImageData(imageData, 0, 0);
  } catch (e) {
    offCtx.globalCompositeOperation = 'source-in';
    offCtx.fillStyle = hexColor;
    offCtx.fillRect(0, 0, w, h);
  }
  return offCanvas;
}

function drawExtraBoldText(ctx, text, x, y, strokeWidth, fillColor) {
  if (strokeWidth > 0) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.miterLimit = 2;
    ctx.strokeStyle = fillColor;
    ctx.lineWidth = strokeWidth;
    ctx.strokeText(text, x, y);
    ctx.restore();
  }
  ctx.fillStyle = fillColor;
  ctx.fillText(text, x, y);
}

function renderLogo(targetCanvas, size) {
  const c = targetCanvas.getContext('2d');
  targetCanvas.width = size;
  targetCanvas.height = size;

  const fontStack = loadedFontName
    ? `'${loadedFontName}', Impact, 'Arial Black', sans-serif`
    : `'CustomOndaFont', Impact, 'Arial Black', sans-serif`;

  // Аккуратный внутренний отступ (обводка цветом фона по краям, как на оригинале)
  const pad = Math.round(size * 0.042);
  const innerSize = size - pad * 2;
  const topAreaHeight = innerSize * 0.785;
  const bottomAreaHeight = innerSize - topAreaHeight;

  const boldFactor = (state.fontBold - 100) / 100;
  const blurPx = (state.vintageBlur / 100) * (size * 0.002);

  // 1. Единый сплошной фон по всему квадрату
  c.clearRect(0, 0, size, size);
  if (!state.transparentBg) {
    c.fillStyle = state.canvasBg;
    c.fillRect(0, 0, size, size);
  }

  // 2. Верхняя зона с диагональным текстом (обрезается с отступом pad, создавая рамку цвета фона)
  c.save();
  c.beginPath();
  c.rect(pad, pad, innerSize, topAreaHeight);
  c.clip();

  const rawBgText = (bgTextInput.value || ' ').toUpperCase();
  const bgPhrase = rawBgText.trim() ? `${rawBgText.trim()}   ` : '';

  if (bgPhrase) {
    c.save();
    c.translate(pad + innerSize / 2, pad + topAreaHeight / 2);
    c.rotate((-31 * Math.PI) / 180);
    c.scale(state.bgWidth / 100, 1);

    const bgFontSize = Math.round(innerSize * 0.115);
    const greyVal = Math.round((state.bgShade / 100) * 255);
    const bgFill = `rgb(${greyVal}, ${greyVal}, ${greyVal})`;
    const bgStroke = bgFontSize * 0.045 * boldFactor;

    c.font = `${bgFontSize}px ${fontStack}`;
    c.textBaseline = 'middle';
    if (blurPx > 0) {
      c.filter = `blur(${blurPx * 0.85}px)`;
    }

    const repeatedLine = bgPhrase.repeat(14);
    const lineHeight = bgFontSize * 0.96;
    const span = innerSize * 1.8;

    for (let y = -span; y <= span; y += lineHeight) {
      const offset = (Math.round(y / lineHeight) % 2) * (bgFontSize * 1.45);
      drawExtraBoldText(c, repeatedLine, -span + offset, y, bgStroke, bgFill);
    }
    c.restore();
  }

  // 3. Центральный силуэт
  let baseImg = null;
  if (rawCustomImg) {
    baseImg = rawCustomImg;
  } else if (activePreset === 'skull') {
    baseImg = skullImg;
  } else if (activePreset === 'insect') {
    baseImg = insectImg;
  }

  if (baseImg && (baseImg.width > 0 || baseImg.naturalWidth > 0)) {
    const tintedSilhouette = createTintedSilhouette(baseImg, state.fgColor);
    const srcW = tintedSilhouette.width;
    const srcH = tintedSilhouette.height;

    const maxBoxW = innerSize * 0.84;
    const maxBoxH = topAreaHeight * 0.88;
    const scale = Math.min(maxBoxW / srcW, maxBoxH / srcH);

    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const drawX = pad + (innerSize - drawW) / 2;
    const drawY = pad + (topAreaHeight - drawH) / 2 + innerSize * 0.015;

    c.save();
    if (blurPx > 0) {
      c.filter = `blur(${blurPx}px)`;
    }
    c.drawImage(tintedSilhouette, drawX, drawY, drawW, drawH);
    c.restore();
  }

  // 4. Значок TM в правом верхнем углу внутри обводки
  if (state.showTm) {
    c.save();
    const tmSize = Math.round(innerSize * 0.085);
    const tmStroke = tmSize * 0.05 * boldFactor;
    c.translate(pad + innerSize * 0.985, pad + innerSize * 0.012);
    c.scale(state.tmWidth / 100, 1);
    c.font = `${tmSize}px ${fontStack}`;
    c.textAlign = 'right';
    c.textBaseline = 'top';
    if (blurPx > 0) {
      c.filter = `blur(${blurPx * 0.8}px)`;
    }
    drawExtraBoldText(c, 'TM', 0, 0, tmStroke, state.fgColor);
    c.restore();
  }

  c.restore();

  // 5. Главный текст снизу — растянутый по ширине от левого края обводки до правого
  const bottomText = (bottomTextInput.value || '').toUpperCase().trim();
  if (bottomText) {
    c.save();
    const maxWidth = innerSize;
    let bottomFontSize = Math.round(bottomAreaHeight * 0.84);
    const userScaleX = state.bottomWidth / 100;

    c.font = `${bottomFontSize}px ${fontStack}`;
    const measuredWidth = c.measureText(bottomText).width * userScaleX;

    if (measuredWidth > maxWidth) {
      bottomFontSize = Math.floor(bottomFontSize * (maxWidth / measuredWidth));
    }

    const bottomStroke = bottomFontSize * 0.048 * boldFactor;

    c.translate(size / 2, pad + topAreaHeight + bottomAreaHeight * 0.56);
    c.scale(userScaleX, 1);

    c.font = `${bottomFontSize}px ${fontStack}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (blurPx > 0) {
      c.filter = `blur(${blurPx}px)`;
    }
    drawExtraBoldText(c, bottomText, 0, 0, bottomStroke, state.fgColor);
    c.restore();
  }
}

function updatePresetButtons() {
  presetBtns.forEach((btn) => {
    const isMatch = !rawCustomImg && btn.dataset.preset === activePreset;
    btn.classList.toggle('active', isMatch);
  });
}

presetBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    activePreset = btn.dataset.preset;
    rawCustomImg = null;
    customImageInput.value = '';
    fileLabel.textContent = 'ЗАГРУЗИТЬ СВОЙ PNG НА ПРОЗРАЧНОМ ФОНЕ';
    resetImageBtn.hidden = true;
    updatePresetButtons();
    renderLogo(canvas, 1000);
  });
});

function syncControlsFromState() {
  canvasBgPicker.value = state.canvasBg;
  canvasBgHex.textContent = state.transparentBg ? 'ПРОЗРАЧНЫЙ' : state.canvasBg.toUpperCase();
  transparentBgCheckbox.checked = state.transparentBg;

  bgSwatches.forEach((btn) => {
    btn.classList.toggle(
      'active',
      !state.transparentBg && btn.dataset.color.toUpperCase() === state.canvasBg.toUpperCase()
    );
  });

  fontBoldSlider.value = state.fontBold;
  fontBoldVal.textContent = `${state.fontBold}%`;

  bgWidthSlider.value = state.bgWidth;
  bgWidthVal.textContent = `${state.bgWidth}%`;

  bottomWidthSlider.value = state.bottomWidth;
  bottomWidthVal.textContent = `${state.bottomWidth}%`;

  tmWidthSlider.value = state.tmWidth;
  tmWidthVal.textContent = `${state.tmWidth}%`;

  vintageBlurSlider.value = state.vintageBlur;
  vintageBlurVal.textContent = `${state.vintageBlur}%`;

  showTmCheckbox.checked = state.showTm;

  bgShadeSlider.value = state.bgShade;
  bgShadeVal.textContent = `${state.bgShade}%`;

  fgColorPicker.value = state.fgColor;
  fgColorHex.textContent = state.fgColor.toUpperCase();

  fgSwatches.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.color.toUpperCase() === state.fgColor.toUpperCase());
  });
}

bgTextInput.addEventListener('input', () => renderLogo(canvas, 1000));
bottomTextInput.addEventListener('input', () => renderLogo(canvas, 1000));

customImageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      rawCustomImg = img;
      fileLabel.textContent = file.name.toUpperCase();
      resetImageBtn.hidden = false;
      updatePresetButtons();
      renderLogo(canvas, 1000);
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

resetImageBtn.addEventListener('click', () => {
  rawCustomImg = null;
  customImageInput.value = '';
  fileLabel.textContent = 'ЗАГРУЗИТЬ СВОЙ PNG НА ПРОЗРАЧНОМ ФОНЕ';
  resetImageBtn.hidden = true;
  updatePresetButtons();
  renderLogo(canvas, 1000);
});

openModalBtn.addEventListener('click', () => {
  advancedModal.hidden = false;
});

function closeModal() {
  advancedModal.hidden = true;
}

closeModalBtn.addEventListener('click', closeModal);
doneModalBtn.addEventListener('click', closeModal);

advancedModal.addEventListener('click', (e) => {
  if (e.target === advancedModal) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !advancedModal.hidden) closeModal();
});

bgSwatches.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.canvasBg = btn.dataset.color;
    state.transparentBg = false;
    syncControlsFromState();
    renderLogo(canvas, 1000);
  });
});

canvasBgPicker.addEventListener('input', (e) => {
  state.canvasBg = e.target.value.toUpperCase();
  state.transparentBg = false;
  syncControlsFromState();
  renderLogo(canvas, 1000);
});

transparentBgCheckbox.addEventListener('change', (e) => {
  state.transparentBg = e.target.checked;
  syncControlsFromState();
  renderLogo(canvas, 1000);
});

fontBoldSlider.addEventListener('input', (e) => {
  state.fontBold = parseInt(e.target.value, 10);
  fontBoldVal.textContent = `${state.fontBold}%`;
  renderLogo(canvas, 1000);
});

bgWidthSlider.addEventListener('input', (e) => {
  state.bgWidth = parseInt(e.target.value, 10);
  bgWidthVal.textContent = `${state.bgWidth}%`;
  renderLogo(canvas, 1000);
});

bottomWidthSlider.addEventListener('input', (e) => {
  state.bottomWidth = parseInt(e.target.value, 10);
  bottomWidthVal.textContent = `${state.bottomWidth}%`;
  renderLogo(canvas, 1000);
});

tmWidthSlider.addEventListener('input', (e) => {
  state.tmWidth = parseInt(e.target.value, 10);
  tmWidthVal.textContent = `${state.tmWidth}%`;
  renderLogo(canvas, 1000);
});

vintageBlurSlider.addEventListener('input', (e) => {
  state.vintageBlur = parseInt(e.target.value, 10);
  vintageBlurVal.textContent = `${state.vintageBlur}%`;
  renderLogo(canvas, 1000);
});

showTmCheckbox.addEventListener('change', (e) => {
  state.showTm = e.target.checked;
  renderLogo(canvas, 1000);
});

bgShadeSlider.addEventListener('input', (e) => {
  state.bgShade = parseInt(e.target.value, 10);
  bgShadeVal.textContent = `${state.bgShade}%`;
  renderLogo(canvas, 1000);
});

fgSwatches.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.fgColor = btn.dataset.color;
    syncControlsFromState();
    renderLogo(canvas, 1000);
  });
});

fgColorPicker.addEventListener('input', (e) => {
  state.fgColor = e.target.value.toUpperCase();
  syncControlsFromState();
  renderLogo(canvas, 1000);
});

resetAdvancedBtn.addEventListener('click', () => {
  state = { ...defaultState };
  syncControlsFromState();
  renderLogo(canvas, 1000);
});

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

syncControlsFromState();
updatePresetButtons();
initCustomFont();
