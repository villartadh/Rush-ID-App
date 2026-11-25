const { Job } = require('../domain/Job.js');
class JobService {
  create(data) { return new Job(data); }
  snapshot(job) { return job instanceof Job ? job.toSnapshot() : new Job(job).toSnapshot(); }
}
module.exports = { JobService };
