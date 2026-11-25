const { PrintJob } = require('../domain/PrintJob.js');
const { PrintEngine } = require('../engines/PrintEngine.js');
const fs = require('fs');
const os = require('os');
const path = require('path');

class PrintingService {
  constructor({ printEngine = new PrintEngine(), logger = () => {}, BrowserWindow: browserWindowFactory = null } = {}) {
    this.printEngine = printEngine;
    this.logger = logger;
    this.BrowserWindow = browserWindowFactory;
  }

  async submit(rawJob = {}) {
    const validation = this.printEngine.validate(rawJob);
    if (!validation.ok) return validation;
    const { profile, copies, jobId, pages, usePrintDialog } = validation;
    const printJob = new PrintJob({ id: jobId, printerName: profile.printerName, paper: profile.paper, pages, copies });
    let printWindow = null;
    let printDocumentPath = null;
    try {
      const BrowserWindow = this.BrowserWindow || require('electron').BrowserWindow;
      const html = this.printEngine.buildHtml({ pages, paper: profile.paper, calibration: { scaleX: profile.scaleX, scaleY: profile.scaleY, offsetXIn: profile.offsetXIn, offsetYIn: profile.offsetYIn }, copies });
      const printDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-id-print-'));
      printDocumentPath = path.join(printDirectory, 'print-job.html');
      fs.writeFileSync(printDocumentPath, html, 'utf8');
      printWindow = new BrowserWindow({ show: false, width: Math.max(800, Math.round(profile.paper.widthIn * 200)), height: Math.max(600, Math.round(profile.paper.heightIn * 200)), webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
      await printWindow.loadFile(printDocumentPath);
      await new Promise(resolve => setTimeout(resolve, 150));
      // Show the Windows printer dialog so the operator can confirm the loaded
      // media, source, and Epson driver options before submitting the job.
      // The custom pageSize already encodes the physical orientation (6 × 4 in for
      // the production workflow). Do not also force Electron's `landscape` flag:
      // doing both can cause the Windows/PrintFab path to rotate the raster a
      // second time. The physical page dimensions are the single source of truth.
      const settings = { silent: !usePrintDialog, printBackground: true, ...(profile.printerName ? { deviceName: profile.printerName } : {}), ...(!usePrintDialog ? { copies } : {}), pageSize: { width: this.printEngine.inchesToMicrons(profile.paper.widthIn), height: this.printEngine.inchesToMicrons(profile.paper.heightIn) }, margins: { marginType: 'custom', top: 0, bottom: 0, left: 0, right: 0 }, scaleFactor: 100 };
      const result = await new Promise(resolve => printWindow.webContents.print(settings, (success, failureReason) => resolve({ success, failureReason: failureReason || '' })));
      if (!result.success) {
        printJob.markFailed();
        this.logger('ERROR', 'PRINT', 'Print job failed', { jobId, printerName: profile.printerName, reason: result.failureReason });
        return { ok: false, code: 'PRINT_FAILED', error: result.failureReason || 'Windows print job failed.', printerName: profile.printerName };
      }
      printJob.markSubmitted();
      this.logger('SUCCESS', 'PRINT', 'Print job submitted', { jobId, printerName: profile.printerName, copies, paper: profile.paper, dpi: profile.dpi, borderless: profile.borderless, calibration: { scaleX: profile.scaleX, scaleY: profile.scaleY, offsetXIn: profile.offsetXIn, offsetYIn: profile.offsetYIn } });
      return { ok: true, status: printJob.status, printerName: profile.printerName, copies, jobId: jobId || null };
    } catch (error) {
      printJob.markFailed();
      this.logger('ERROR', 'PRINT', 'Print job exception', { jobId, printerName: profile.printerName, error: error.message || String(error) });
      return { ok: false, code: 'PRINT_EXCEPTION', error: error.message || String(error), printerName: profile.printerName };
    } finally {
      if (printWindow && !printWindow.isDestroyed()) printWindow.close();
      if (printDocumentPath) {
        try {
          fs.rmSync(printDocumentPath, { force: true });
          fs.rmdirSync(path.dirname(printDocumentPath));
        } catch (error) {
          this.logger('WARN', 'PRINT', 'Temporary print document cleanup failed', { error: error.message || String(error) });
        }
      }
    }
  }
}
module.exports = { PrintingService };
