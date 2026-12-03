import dotenv from 'dotenv';

// Load environment variables from .env file if present
dotenv.config();

/**
 * Custom error class for invalid or missing configuration values.
 */
export class ConfigurationError extends Error {
  constructor(message) {
    super(`[ConfigurationError] ${message}`);
    this.name = 'ConfigurationError';
  }
}

const VALID_NODE_ENVS = ['development', 'production', 'test'];

/**
 * Validates and normalizes raw environment variables.
 *
 * @param {Record<string, string | undefined>} rawEnv - Environment variables source (defaults to process.env)
 * @returns {{
 *   port: number,
 *   nodeEnv: 'development' | 'production' | 'test',
 *   corsOrigin: string,
 *   corsOrigins: string[],
 *   mongoUri: string,
 *   jwtSecret: string | undefined,
 *   jwtExpiresIn: string
 * }}
 */
export function validateConfig(rawEnv = process.env) {
  const errors = [];

  // 1. NODE_ENV validation
  const rawNodeEnv = rawEnv.NODE_ENV || 'development';
  if (!VALID_NODE_ENVS.includes(rawNodeEnv)) {
    errors.push(
      `Invalid NODE_ENV "${rawNodeEnv}". Allowed values are: ${VALID_NODE_ENVS.join(', ')}.`
    );
  }
  const nodeEnv = rawNodeEnv;

  // 2. PORT validation
  let port = 5000;
  if (rawEnv.PORT !== undefined && rawEnv.PORT !== '') {
    const parsedPort = Number(rawEnv.PORT);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      errors.push(
        `Invalid PORT "${rawEnv.PORT}". Must be an integer between 1 and 65535.`
      );
    } else {
      port = parsedPort;
    }
  }

  // 3. CORS_ORIGIN validation
  let corsOrigins = ['http://localhost:5173'];
  let corsOrigin = 'http://localhost:5173';
  if (rawEnv.CORS_ORIGIN !== undefined) {
    const trimmed = rawEnv.CORS_ORIGIN.trim();
    if (trimmed.length === 0) {
      errors.push('Invalid CORS_ORIGIN: cannot be an empty string.');
    } else {
      const parts = trimmed.split(',').map((p) => p.trim()).filter(Boolean);
      if (parts.length === 0) {
        errors.push('Invalid CORS_ORIGIN: no valid origins provided.');
      } else {
        const validatedOrigins = [];
        for (const part of parts) {
          if (part === '*') {
            errors.push('Invalid CORS_ORIGIN: wildcard "*" is not permitted with credentialed authentication.');
            continue;
          }
          try {
            const parsedUrl = new URL(part);
            if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
              errors.push(`Invalid CORS_ORIGIN "${part}": protocol must be http or https.`);
              continue;
            }
            if (!parsedUrl.hostname) {
              errors.push(`Invalid CORS_ORIGIN "${part}": hostname is required.`);
              continue;
            }
            const normalized = `${parsedUrl.protocol}//${parsedUrl.host}`;
            if (!validatedOrigins.includes(normalized)) {
              validatedOrigins.push(normalized);
            }
          } catch {
            errors.push(`Invalid CORS_ORIGIN "${part}": must be a valid absolute URL (e.g., http://localhost:5173).`);
          }
        }
        if (validatedOrigins.length > 0) {
          corsOrigins = validatedOrigins;
          corsOrigin = validatedOrigins[0];
        }
      }
    }
  }

  // 4. MONGODB_URI validation
  let mongoUri;
  const rawMongoUri = rawEnv.MONGODB_URI;

  if (nodeEnv === 'production') {
    if (!rawMongoUri || rawMongoUri.trim().length === 0) {
      errors.push(
        'MONGODB_URI is required in production environment. A valid MongoDB connection string must be provided.'
      );
    }
  }

  if (rawMongoUri && rawMongoUri.trim().length > 0) {
    const trimmedUri = rawMongoUri.trim();
    if (!trimmedUri.startsWith('mongodb://') && !trimmedUri.startsWith('mongodb+srv://')) {
      errors.push(
        'Invalid MONGODB_URI. Connection string must start with "mongodb://" or "mongodb+srv://".'
      );
    } else {
      if (nodeEnv === 'production' && trimmedUri.startsWith('mongodb://')) {
        const hasReplicaSetParam = /[?&]replicaSet=[^&#]+/i.test(trimmedUri);
        if (!hasReplicaSetParam) {
          errors.push(
            'Production MONGODB_URI using "mongodb://" must include a replicaSet query parameter (or use "mongodb+srv://") because ACID transactions require a replica set.'
          );
        }
      }
      mongoUri = trimmedUri;
    }
  } else if (nodeEnv !== 'production') {
    // Sensible development and test default
    mongoUri = 'mongodb://localhost:27017/codeverse';
  }

  // 5. Proxy & HTTP Cookie configuration
  let trustProxy = false;
  if (rawEnv.TRUST_PROXY !== undefined && rawEnv.TRUST_PROXY !== '') {
    const rawProxy = String(rawEnv.TRUST_PROXY).trim();
    const lowerProxy = rawProxy.toLowerCase();
    if (lowerProxy === 'true') {
      trustProxy = true;
    } else if (lowerProxy === 'false') {
      trustProxy = false;
    } else if (/^\d+$/.test(rawProxy)) {
      const hops = Number.parseInt(rawProxy, 10);
      trustProxy = hops > 0 ? hops : false;
    } else if (['loopback', 'linklocal', 'uniquelocal'].includes(lowerProxy)) {
      trustProxy = lowerProxy;
    } else {
      errors.push(
        `Invalid TRUST_PROXY "${rawProxy}". Allowed values: false, true, a non-negative integer hop count, loopback, linklocal, or uniquelocal.`
      );
    }
  }

  let cookieSecure = nodeEnv === 'production';
  if (rawEnv.COOKIE_SECURE !== undefined && rawEnv.COOKIE_SECURE !== '') {
    const rawSecure = String(rawEnv.COOKIE_SECURE).trim().toLowerCase();
    if (rawSecure === 'true') {
      cookieSecure = true;
    } else if (rawSecure === 'false') {
      cookieSecure = false;
    } else if (rawSecure === 'auto') {
      cookieSecure = 'auto';
    } else {
      errors.push(
        `Invalid COOKIE_SECURE "${rawEnv.COOKIE_SECURE}". Allowed values: true, false, or auto.`
      );
    }
  }

  let cookieSameSite = nodeEnv === 'production' ? 'strict' : 'lax';
  if (rawEnv.COOKIE_SAME_SITE !== undefined && rawEnv.COOKIE_SAME_SITE !== '') {
    const rawSameSite = String(rawEnv.COOKIE_SAME_SITE).trim().toLowerCase();
    if (rawSameSite === 'strict' || rawSameSite === 'lax' || rawSameSite === 'none') {
      if (rawSameSite === 'none' && cookieSecure !== true) {
        errors.push('COOKIE_SAME_SITE="none" requires COOKIE_SECURE=true.');
      }
      cookieSameSite = rawSameSite;
    } else {
      errors.push(
        `Invalid COOKIE_SAME_SITE "${rawEnv.COOKIE_SAME_SITE}". Allowed values: strict, lax, or none.`
      );
    }
  }

  let serveFrontend = nodeEnv === 'production';
  if (rawEnv.SERVE_FRONTEND !== undefined && rawEnv.SERVE_FRONTEND !== '') {
    const rawServe = String(rawEnv.SERVE_FRONTEND).trim().toLowerCase();
    if (rawServe === 'true') {
      serveFrontend = true;
    } else if (rawServe === 'false') {
      serveFrontend = false;
    } else {
      errors.push(
        `Invalid SERVE_FRONTEND "${rawEnv.SERVE_FRONTEND}". Allowed values: true or false.`
      );
    }
  }

  if (errors.length > 0) {
    throw new ConfigurationError(`Environment validation failed:\n  - ${errors.join('\n  - ')}`);
  }

  // Optional JWT settings preserved for downstream auth milestones
  const jwtSecret = rawEnv.JWT_SECRET || (nodeEnv === 'production' ? undefined : 'dev_secret_key_for_local_development_only_replace_in_prod');
  const jwtExpiresIn = rawEnv.JWT_EXPIRES_IN || '24h';

  return {
    port,
    nodeEnv,
    corsOrigin,
    corsOrigins,
    mongoUri,
    jwtSecret,
    jwtExpiresIn,
    trustProxy,
    cookieSecure,
    cookieSameSite,
    serveFrontend
  };
}

export const config = validateConfig(process.env);
