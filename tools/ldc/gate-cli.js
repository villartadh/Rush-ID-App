const { runAutomaticGate } = require('./lib/gate-runner');

(async () => {
  const fullRegression = process.argv.includes('--full');
  const { report, sessionDir } = await runAutomaticGate({
    fullRegression,
    onEvent: (event) => {
      if (event.type === 'command-start') console.log(`RUN  ${event.label}`);
      if (event.type === 'command-end') console.log(`${event.exitCode === 0 ? 'PASS' : 'FAIL'} ${event.label}`);
    }
  });
  console.log(`Session: ${report.sessionId}`);
  console.log(`Result: ${report.overallStatus}`);
  console.log(`Evidence: ${sessionDir}`);
  if (report.overallStatus === 'FAIL' || report.overallStatus === 'BLOCKED') process.exitCode = 1;
})().catch((error) => {
  console.error(error.stack || error.message || String(error));
  process.exitCode = 1;
});
