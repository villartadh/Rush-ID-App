const { PrintEngine } = require('../engines/PrintEngine.js');
const { PrintingService } = require('../services/PrintingService.js');
const { CustomerService } = require('../services/CustomerService.js');
const { JobService } = require('../services/JobService.js');
const { PrinterProfileRepository } = require('../repositories/PrinterProfileRepository.js');
const { CustomerHistoryService } = require('../services/CustomerHistoryService.js');
const { PhotoVaultService } = require('../services/PhotoVaultService.js');
const { PrivacyService } = require('../services/PrivacyService.js');
const { PrivacyOperationsService } = require('../services/PrivacyOperationsService.js');
const { AdminService } = require('../services/AdminService.js');
const { PhotoProcessingService } = require('../services/PhotoProcessingService.js');
const { LayoutEngine } = require('../engines/LayoutEngine.js');
const { LayoutService } = require('../services/LayoutService.js');
const { BackupService } = require('../services/BackupService.js');

class RushIdApplication {
  constructor({ app, log = () => {}, historyStore, photoVault, privacyStore, adminStore, photoProcessor, selectExportDirectory, selectBackupParentDirectory, selectBackupDirectory, fsModule, pathModule, now, appVersion } = {}) {
    this.printEngine = new PrintEngine();
    this.printing = new PrintingService({ printEngine: this.printEngine, logger: log });
    this.customers = new CustomerService();
    this.jobs = new JobService();
    this.printerProfiles = new PrinterProfileRepository({ app, log });
    this.history = new CustomerHistoryService({ store: historyStore });
    this.photos = new PhotoVaultService({ store: photoVault });
    this.privacy = new PrivacyService({ store: privacyStore });
    this.admin = new AdminService({ store: adminStore });
    this.privacyOperations = new PrivacyOperationsService({
      privacyService: this.privacy,
      adminService: this.admin,
      historyService: this.history,
      photoVaultService: this.photos,
      logger: log,
      selectExportDirectory,
      fsModule,
      pathModule,
      now
    });
    this.backups = new BackupService({
      app,
      adminService: this.admin,
      logger: log,
      selectBackupParentDirectory,
      selectBackupDirectory,
      fsModule,
      pathModule,
      now,
      appVersion
    });
    this.photoProcessing = new PhotoProcessingService(photoProcessor);
    this.layout = new LayoutService({ engine: new LayoutEngine() });
  }
}
module.exports = { RushIdApplication };
