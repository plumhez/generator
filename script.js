const bgTextInput = document.getElementById('bgText');
const bottomTextInput = document.getElementById('bottomText');
const customImageInput = document.getElementById('customImage');
const fileLabel = document.getElementById('fileLabel');
const resetImageBtn = document.getElementById('resetImageBtn');
const qualitySelect = document.getElementById('qualitySelect');
const downloadBtn = document.getElementById('downloadBtn');
const canvas = document.getElementById('logoCanvas');

const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const doneModalBtn = document.getElementById('doneModalBtn');
const resetAdvancedBtn = document.getElementById('resetAdvancedBtn');
const advancedModal = document.getElementById('advancedModal');

const bgWidthSlider = document.getElementById('bgWidthSlider');
const bottomWidthSlider = document.getElementById('bottomWidthSlider');
const tmWidthSlider = document.getElementById('tmWidthSlider');
const showTmCheckbox = document.getElementById('showTmCheckbox');
const bgShadeSlider = document.getElementById('bgShadeSlider');
const fgColorPicker = document.getElementById('fgColorPicker');
const swatches = document.querySelectorAll('.swatch');

const bgWidthVal = document.getElementById('bgWidthVal');
const bottomWidthVal = document.getElementById('bottomWidthVal');
const tmWidthVal = document.getElementById('tmWidthVal');
const bgShadeVal = document.getElementById('bgShadeVal');
const fgColorHex = document.getElementById('fgColorHex');

const defaultState = {
  bgWidth: 100,
  bottomWidth: 100,
  tmWidth: 90,
  showTm: true,
  bgShade: 28,
  fgColor: '#FFFFFF'
};

let state = { ...defaultState };
let rawCustomImg = null;

function createDefaultInsectCanvas() {
  const c = document.createElement('canvas');
  c.width = 500;
  c.height = 320;
  const g = c.getContext('2d');

  g.strokeStyle = '#FFFFFF';
  g.fillStyle = '#FFFFFF';
  g.lineCap = 'round';
  g.lineJoin = 'round';

  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(115, 95);
  g.lineTo(42, 74);
  g.stroke();

  g.lineWidth = 4.5;
  g.beginPath();
  g.moveTo(118, 98);
  g.lineTo(48, 88);
  g.stroke();

  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(112, 97);
  g.lineTo(136, 105);
  g.lineTo(222, 146);
  g.stroke();

  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(222, 146);
  g.quadraticCurveTo(315, 162, 415, 170);
  g.stroke();

  g.save();
  g.translate(325, 159);
  g.rotate((8 * Math.PI) / 180);
  g.beginPath();
  g.ellipse(0, 0, 75, 9, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(155, 115);
  g.lineTo(122, 152);
  g.lineTo(94, 218);
  g.stroke();

  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(218, 145);
  g.lineTo(195, 190);
  g.lineTo(182, 252);
  g.stroke();

  g.lineWidth = 5.5;
  g.beginPath();
  g.moveTo(235, 148);
  g.lineTo(258, 188);
  g.lineTo(252, 246);
  g.stroke();

  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(268, 152);
  g.lineTo(348, 64);
  g.lineTo(386, 205);
  g.lineTo(402, 222);
  g.stroke();

  g.lineWidth = 5.5;
  g.beginPath();
  g.moveTo(285, 155);
  g.lineTo(330, 92);
  g.lineTo(352, 214);
  g.stroke();

  return c;
}

const defaultSilhouetteCanvas = createDefaultInsectCanvas();

function hexToRgb(hex) {
  const cleanHex = hex.replace('#', '');
  const num = parseInt(cleanHex, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function createTintedSilhouette(source, hexColor) {
  const offCanvas = document.createElement('canvas');
  offCanvas.width = source.naturalWidth || source.width || 500;
  offCanvas.height = source.naturalHeight || source.height || 320;
  const offCtx = offCanvas.getContext('2d');

  offCtx.drawImage(source, 0, 0, offCanvas.width, offCanvas.height);
  const imageData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);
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
  return offCanvas;
}

function renderLogo(targetCanvas, size) {
  const c = targetCanvas.getContext('2d');
  targetCanvas.width = size;
  targetCanvas.height = size;

  const fontStack = "'Arial Black', Impact, sans-serif";
  const topAreaHeight = size * 0.775;
  const bottomAreaHeight = size - topAreaHeight;

  c.fillStyle = '#111111';
  c.fillRect(0, 0, size, size);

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
    c.scale(state.bgWidth / 100, 1);

    const bgFontSize = Math.round(size * 0.088);
    const greyVal = Math.round((state.bgShade / 100) * 255);
    c.font = `900 ${bgFontSize}px ${fontStack}`;
    c.fillStyle = `rgb(${greyVal}, ${greyVal}, ${greyVal})`;
    c.textBaseline = 'middle';

    const repeatedLine = bgPhrase.repeat(14);
    const lineHeight = bgFontSize * 1.08;
    const span = size * 1.8;

    for (let y = -span; y <= span; y += lineHeight) {
      const offset = (Math.round(y / lineHeight) % 2) * (bgFontSize * 1.4);
      c.fillText(repeatedLine, -span + offset, y);
    }
    c.restore();
  }

  const baseImg = rawCustomImg || defaultSilhouetteCanvas;
  if (baseImg && (baseImg.width > 0 || baseImg.naturalWidth > 0)) {
    const tintedSilhouette = createTintedSilhouette(baseImg, state.fgColor);
    const srcW = tintedSilhouette.width;
    const srcH = tintedSilhouette.height;

    const maxBoxW = size * 0.84;
    const maxBoxH = topAreaHeight * 0.86;
    const scale = Math.min(maxBoxW / srcW, maxBoxH / srcH);

    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const drawX = (size - drawW) / 2;
    const drawY = (topAreaHeight - drawH) / 2 + size * 0.02;

    c.save();
    c.filter = `blur(${Math.max(0.5, size * 0.0008)}px)`;
    c.drawImage(tintedSilhouette, drawX, drawY, drawW, drawH);
    c.restore();
  }

  if (state.showTm) {
    c.save();
    const tmSize = Math.round(size * 0.068);
    c.translate(size * 0.96, size * 0.032);
    c.scale(state.tmWidth / 100, 1);
    c.font = `900 ${tmSize}px ${fontStack}`;
    c.fillStyle = state.fgColor;
    c.textAlign = 'right';
    c.textBaseline = 'top';
    c.fillText('TM', 0, 0);
    c.restore();
  }

  c.restore();

  c.fillStyle = '#0D0D0D';
  c.fillRect(0, topAreaHeight, size, bottomAreaHeight);

  const bottomText = (bottomTextInput.value || '').toUpperCase().trim();
  if (bottomText) {
    c.save();
    const targetWidth = size * 0.91;
    let bottomFontSize = Math.round(bottomAreaHeight * 0.82);

    c.font = `900 ${bottomFontSize}px ${fontStack}`;
    const measuredWidth = c.measureText(bottomText).width;
    const desiredScaleX = state.bottomWidth / 100;

    let finalScaleX = desiredScaleX;
    if (measuredWidth * desiredScaleX > targetWidth) {
      bottomFontSize = Math.floor(bottomFontSize * (targetWidth / (measuredWidth * desiredScaleX)));
    }

    c.translate(size / 2, topAreaHeight + bottomAreaHeight * 0.54);
    c.scale(finalScaleX, 1.06);

    c.font = `900 ${bottomFontSize}px ${fontStack}`;
    c.fillStyle = state.fgColor;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.filter = `blur(${Math.max(0.4, size * 0.0006)}px)`;
    c.fillText(bottomText, 0, 0);
    c.restore();
  }

  c.strokeStyle = '#262626';
  c.lineWidth = Math.max(2, size * 0.012);
  c.strokeRect(0, 0, size, size);
}

function syncControlsFromState() {
  bgWidthSlider.value = state.bgWidth;
  bgWidthVal.textContent = `${state.bgWidth}%`;

  bottomWidthSlider.value = state.bottomWidth;
  bottomWidthVal.textContent = `${state.bottomWidth}%`;

  tmWidthSlider.value = state.tmWidth;
  tmWidthVal.textContent = `${state.tmWidth}%`;

  showTmCheckbox.checked = state.showTm;

  bgShadeSlider.value = state.bgShade;
  bgShadeVal.textContent = `${state.bgShade}%`;

  fgColorPicker.value = state.fgColor;
  fgColorHex.textContent = state.fgColor.toUpperCase();

  swatches.forEach((btn) => {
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
      renderLogo(canvas, 1000);
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

resetImageBtn.addEventListener('click', () => {
  rawCustomImg = null;
  customImageInput.value = '';
  fileLabel.textContent = 'ВЫБРАТЬ PNG НА ПРОЗРАЧНОМ ФОНЕ';
  resetImageBtn.hidden = true;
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

showTmCheckbox.addEventListener('change', (e) => {
  state.showTm = e.target.checked;
  renderLogo(canvas, 1000);
});

bgShadeSlider.addEventListener('input', (e) => {
  state.bgShade = parseInt(e.target.value, 10);
  bgShadeVal.textContent = `${state.bgShade}%`;
  renderLogo(canvas, 1000);
});

swatches.forEach((btn) => {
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
renderLogo(canvas, 1000);
