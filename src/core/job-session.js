const JOB_SESSION_SCHEMA = 1;

function createJobSession(overrides = {}) {
  const now = new Date().toISOString();
  return {
    schemaVersion: JOB_SESSION_SCHEMA,
    jobId: overrides.jobId || `JOB-${now.replace(/[-:TZ.]/g, '').slice(0, 14)}`,
    createdAt: overrides.createdAt || now,
    customer: {
      name: String(overrides.customer?.name || '').trim(),
      mobile: String(overrides.customer?.mobile || '').trim(),
      reference: String(overrides.customer?.reference || '').trim()
    },
    source: {
      fileName: String(overrides.source?.fileName || '').trim(),
      width: Number(overrides.source?.width || 0),
      height: Number(overrides.source?.height || 0)
    }
  };
}

function updateCustomer(session, fields = {}) {
  if (!session || session.schemaVersion !== JOB_SESSION_SCHEMA) throw new Error('Invalid job session');
  session.customer.name = String(fields.name ?? session.customer.name).trim();
  session.customer.mobile = String(fields.mobile ?? session.customer.mobile).trim();
  session.customer.reference = String(fields.reference ?? session.customer.reference).trim();
  return session;
}

function updateSource(session, source = {}) {
  if (!session || session.schemaVersion !== JOB_SESSION_SCHEMA) throw new Error('Invalid job session');
  session.source = {
    fileName: String(source.fileName || '').trim(),
    width: Number(source.width || 0),
    height: Number(source.height || 0)
  };
  return session;
}

function customerLabel(session) {
  return session?.customer?.name || 'Walk-in Customer';
}

module.exports = { JOB_SESSION_SCHEMA, createJobSession, updateCustomer, updateSource, customerLabel };
