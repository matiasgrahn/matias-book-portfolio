// Run from the existing backend folder. Only this process uses the portfolio routes.
const { createRequire } = require('node:module');
const path = require('node:path');
const backend = createRequire(path.resolve('server.js'));
const express = backend('express');
const sql = backend('mssql');

async function summary(req, res) {
  res.set('Cache-Control', 'no-store');
  try {
    const pool = await sql.connect({
      server: process.env.DB_SERVER_LOCAL,
      database: process.env.DB_NAME_LOCAL,
      user: process.env.DB_USER_LOCAL,
      password: process.env.DB_PASSWORD_LOCAL,
      options: { encrypt: true, trustServerCertificate: true },
    });
    // Only categories leave SQL. Missing or unrecognized results never count as a pass.
    const result = await pool.request().query(`
      SELECT TOP (1)
        CASE WHEN Levytila IS NULL THEN 'unknown' WHEN Levytila < 20 THEN 'review' ELSE 'ok' END AS disk,
        CASE WHEN Paivitykset = '0 kpl' THEN 'ok'
             WHEN TRY_CONVERT(int, REPLACE(Paivitykset, ' kpl', '')) > 0 THEN 'review'
             ELSE 'unknown' END AS updates,
        CASE WHEN NetworkStatus = 'Connected' THEN 'ok'
             WHEN NetworkStatus IN ('Disconnected', 'No reply') THEN 'review'
             ELSE 'unknown' END AS network,
        CASE WHEN SoftwareHealth = 'OK' THEN 'ok'
             WHEN SoftwareHealth = 'Missing Components' THEN 'review'
             ELSE 'unknown' END AS software
      FROM SystemDiagnostics ORDER BY ID DESC`);
    if (!result.recordset.length) return res.sendStatus(204);
    res.json(result.recordset[0]);
  } catch {
    res.sendStatus(503);
  }
}

// The legacy module starts listening at import time and exports no app.
// Wrap its single listen call instead of editing the original repository.
const listen = express.application.listen;
express.application.listen = function (port, ready) {
  express.application.listen = listen;
  const gateway = express();
  gateway.disable('x-powered-by');
  gateway.use(backend('cors')({ origin: /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/ }));
  gateway.get('/api/diagnostics-summary', summary);
  // Never forward the legacy /api/status endpoint, which returns an entire device row.
  gateway.get('/api/modbus', this);
  gateway.post('/api/chat', this);
  return gateway.listen(port, '127.0.0.1', ready);
};
backend('./server.js');
