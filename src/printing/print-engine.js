const INCH_TO_MICRONS = 25400;
const DEFAULT_PAPER = { id: '4x6', name: '4 × 6 in', widthIn: 6, heightIn: 4 };
const SUPPORTED_DPI = [300, 600];

function finite(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function inchesToMicrons(inches) {
  return Math.round(finite(inches, 0) * INCH_TO_MICRONS);
}

function normalizePaper(paper = DEFAULT_PAPER) {
  const widthIn = finite(paper.widthIn, DEFAULT_PAPER.widthIn);
  const heightIn = finite(paper.heightIn, DEFAULT_PAPER.heightIn);
  if (!(widthIn > 0 && heightIn > 0 && widthIn <= 100 && heightIn <= 100)) {
    throw new Error('Invalid paper dimensions.');
  }
  return {
    id: String(paper.id || `${widthIn}x${heightIn}`),
    name: String(paper.name || `${widthIn} × ${heightIn} in`),
    widthIn,
    heightIn
  };
}

function normalizePrintProfile(input = {}) {
  const paper = normalizePaper(input.paper || DEFAULT_PAPER);
  const dpi = SUPPORTED_DPI.includes(Number(input.dpi)) ? Number(input.dpi) : 300;
  const calibration = input.calibration || { scaleX: input.scaleX, scaleY: input.scaleY, offsetXIn: input.offsetXIn, offsetYIn: input.offsetYIn };
  return {
    id: String(input.id || '').trim(),
    printerName: String(input.printerName || '').trim(),
    paper,
    dpi,
    borderless: input.borderless === true,
    color: input.color !== false,
    quality: String(input.quality || 'high'),
    scaleX: clamp(finite(calibration.scaleX, 1), 0.95, 1.05),
    scaleY: clamp(finite(calibration.scaleY, 1), 0.95, 1.05),
    offsetXIn: clamp(finite(calibration.offsetXIn, 0), -1, 1),
    offsetYIn: clamp(finite(calibration.offsetYIn, 0), -1, 1),
    updatedAt: String(input.updatedAt || new Date().toISOString())
  };
}

function validatePrintJob(job = {}) {
  const profile = normalizePrintProfile(job.profile || job);
  const usePrintDialog = job.usePrintDialog === true;
  if (!profile.printerName && !usePrintDialog) return { ok: false, code: 'PRINTER_REQUIRED', error: 'Select a Windows printer first.' };
  const pages = Array.isArray(job.pages) ? job.pages.filter(x => typeof x === 'string' && x.startsWith('data:image/')) : [];
  const hasSingle = typeof job.imageData === 'string' && job.imageData.startsWith('data:image/');
  if (!pages.length && !hasSingle) return { ok: false, code: 'IMAGE_REQUIRED', error: 'A rendered print image is required.' };
  const copies = Math.trunc(finite(job.copies, 1));
  if (copies < 1 || copies > 100) return { ok: false, code: 'COPIES_INVALID', error: 'Copies must be between 1 and 100.' };
  return { ok: true, profile, copies, jobId: String(job.jobId || ''), pages: pages.length ? pages : [job.imageData], usePrintDialog };
}

function formatInches(value) { return Number(Number(value).toFixed(6)); }

function buildPrintHtml({ imageData, pages: pageImages, paper = DEFAULT_PAPER, calibration = {}, copies = 1 }) {
  const p = normalizePaper(paper);
  const c = normalizePrintProfile({ paper: p, calibration });
  const sx = c.scaleX;
  const sy = c.scaleY;
  const ox = c.offsetXIn;
  const oy = c.offsetYIn;
  const sourcePages = Array.isArray(pageImages) && pageImages.length ? pageImages : [imageData];
  const pages = Array.from({ length: Math.max(1, copies) }, () => sourcePages).flat().map(image => `
    <section class="page">
      <img src="${String(image).replace(/"/g, '&quot;')}" style="width:${formatInches(p.widthIn * sx)}in;height:${formatInches(p.heightIn * sy)}in;left:${formatInches(ox)}in;top:${formatInches(oy)}in" />
    </section>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @page{size:${p.widthIn}in ${p.heightIn}in;margin:0}
    html,body{margin:0;padding:0;width:${p.widthIn}in;background:#fff}
    body{font-size:0}
    .page{position:relative;width:${p.widthIn}in;height:${p.heightIn}in;overflow:hidden;break-after:page;page-break-after:always}
    .page:last-child{break-after:auto;page-break-after:auto}
    .page img{position:absolute;display:block;max-width:none;max-height:none;margin:0;padding:0;border:0}
  </style></head><body>${pages}</body></html>`;
}

module.exports = {
  INCH_TO_MICRONS,
  DEFAULT_PAPER,
  SUPPORTED_DPI,
  inchesToMicrons,
  normalizePaper,
  normalizePrintProfile,
  validatePrintJob,
  buildPrintHtml
};
