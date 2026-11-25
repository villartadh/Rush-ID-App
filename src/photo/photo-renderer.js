function drawPhotoCover(canvas, image, slot) {
  const ctx = canvas.getContext("2d");
  const cw = canvas.width;
  const ch = canvas.height;

  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = "#e9edf1";
  ctx.fillRect(0, 0, cw, ch);

  if (!image) return;

  const iw = image.naturalWidth;
  const ih = image.naturalHeight;
  const targetRatio = slot.w / slot.h;
  const sourceRatio = iw / ih;

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (sourceRatio > targetRatio) {
    sw = ih * targetRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / targetRatio;
    sy = (ih - sh) / 2;
  }

  // Auto-rotation is a layout operation. The photograph itself remains upright.
  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, cw, ch);
}

module.exports = { drawPhotoCover };
