import { waitForBackendHealth } from './lib/readiness.mjs';

const args = process.argv.slice(2);
const urlArg = args.find((a) => a.startsWith('--url='));
const timeoutArg = args.find((a) => a.startsWith('--timeout='));
const port = Number(process.env.PORT || 5000);
const baseUrl = urlArg
  ? urlArg.slice('--url='.length).replace(/\/+$/, '')
  : (process.env.HEALTHCHECK_URL || `http://127.0.0.1:${port}`);
const healthUrl = baseUrl.endsWith('/api/health') ? baseUrl : `${baseUrl}/api/health`;
const originBase = baseUrl.endsWith('/api/health') ? baseUrl.slice(0, -'/api/health'.length) : baseUrl;
const timeoutMs = timeoutArg ? Number(timeoutArg.slice('--timeout='.length)) : 5000;
const verifyOrigin = args.includes('--verify-origin');

try {
  const health = await waitForBackendHealth({
    url: healthUrl,
    timeoutMs: Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 5000,
    intervalMs: 400,
    requireTransactions: true
  });

  if (verifyOrigin) {
    const homeRes = await fetch(`${originBase}/`, { signal: AbortSignal.timeout(3000) });
    const homeType = homeRes.headers.get('content-type') || '';
    await homeRes.body?.cancel();
    if (!homeRes.ok || !homeType.includes('text/html')) {
      throw new Error(`Expected HTML on GET ${originBase}/, received ${homeRes.status} (${homeType})`);
    }
    const apiMissingRes = await fetch(`${originBase}/api/__readiness_missing__`, { signal: AbortSignal.timeout(3000) });
    const apiMissingType = apiMissingRes.headers.get('content-type') || '';
    await apiMissingRes.body?.cancel();
    if (apiMissingRes.status !== 404 || !apiMissingType.includes('application/json')) {
      throw new Error(`Expected 404 JSON on unknown /api route, received ${apiMissingRes.status} (${apiMissingType})`);
    }
  }

  console.log(
    `[Healthcheck] READY: status=${health.status} database=${health.database} transactions=${health.transactions} uptime=${Math.round(health.uptime)}s`
  );
  process.exitCode = 0;
} catch (err) {
  console.error(`[Healthcheck] NOT READY: ${err.message}`);
  process.exitCode = 1;
}
