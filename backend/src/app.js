import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/env.js';
import { getDatabaseStatus } from './config/database.js';
import { canUseTransactions } from './services/rewardService.js';
import { csrfProtection, isAllowedOrigin, normalizeOrigin } from './middleware/csrfProtection.js';
import { errorHandler, notFoundHandler, AppError } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import topicRoutes from './routes/topic.routes.js';
import campaignRoutes from './routes/campaign.routes.js';
import leaderboardRoutes from './routes/leaderboard.routes.js';
import mentorRoutes from './routes/mentor.routes.js';
import guildRoutes from './routes/guild.routes.js';

const DEFAULT_FRONTEND_DIST_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/dist');

function isSameOrigin(requestOrigin, req) {
  const host = req.get('host');
  if (!host) return false;
  const normalized = normalizeOrigin(requestOrigin);
  if (!normalized) return false;
  const originUrl = new URL(normalized);
  const protocolMatches = !req.protocol || originUrl.protocol === `${req.protocol.toLowerCase()}:`;
  return originUrl.host === host.toLowerCase() && protocolMatches;
}

/**
 * Builds the Express application instance for API handling and optional
 * same-origin static frontend serving.
 *
 * @param {object} [options]
 * @param {string} [options.frontendDistDir]
 * @param {boolean} [options.serveFrontend]
 * @returns {import('express').Express}
 */
export function createApp(options = {}) {
  const frontendDistDir = options.frontendDistDir || DEFAULT_FRONTEND_DIST_DIR;
  const frontendIndexFile = path.join(frontendDistDir, 'index.html');
  const shouldServeFrontend = options.serveFrontend !== undefined
    ? Boolean(options.serveFrontend)
    : (config.nodeEnv === 'production' || config.serveFrontend);

  const instance = express();

  // Honor configured reverse-proxy trust for client IPs (rate limits) and X-Forwarded-Proto
  instance.set('trust proxy', config.trustProxy);

  // Security and CORS middleware
  instance.use((req, res, next) => {
    return cors({
      origin: (requestOrigin, callback) => {
        // Allow non-browser / credential-less calls or exact same-origin browser mutations
        if (!requestOrigin || isSameOrigin(requestOrigin, req)) {
          return callback(null, true);
        }
        if (isAllowedOrigin(requestOrigin, config.corsOrigins, config.nodeEnv)) {
          return callback(null, true);
        }
        return callback(new AppError(`CORS origin denied for "${requestOrigin}".`, 403, 'CORS_ORIGIN_DENIED'));
      },
      credentials: true
    })(req, res, next);
  });

  // Body and cookie parsing middleware
  instance.use(express.json({ limit: '1mb' }));
  instance.use(express.urlencoded({ extended: true, limit: '1mb' }));
  instance.use(cookieParser());

  // Cross-Site Request Forgery origin validation for browser mutations
  instance.use(csrfProtection);

  /**
   * Health probe endpoint
   * GET /api/health
   * Returns immediate process liveliness, uptime, and database connectivity state.
   */
  instance.get('/api/health', (_req, res) => {
    const dbStatus = getDatabaseStatus();
    res.status(200).json({
      status: 'ok',
      service: 'CodeVerse API Gateway',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: dbStatus.state,
      transactions: canUseTransactions()
    });
  });

  // Authentication routes
  instance.use('/api/auth', authRoutes);

  // Curriculum and Topics routes
  instance.use('/api/topics', topicRoutes);

  // Game Campaign routes
  instance.use('/api/game', campaignRoutes);

  // Global Leaderboard routes
  instance.use('/api/leaderboard', leaderboardRoutes);

  // AI Flight Mentor routes
  instance.use('/api/ai', mentorRoutes);

  // Persistent Guilds routes
  instance.use('/api/guilds', guildRoutes);

  // Ensure unmapped /api/* requests always return structured JSON errors, never index.html
  instance.use('/api', notFoundHandler);

  // Same-origin built SPA static serving in production or when SERVE_FRONTEND=true
  if (shouldServeFrontend && fs.existsSync(frontendIndexFile)) {
    const assetsDir = path.join(frontendDistDir, 'assets');
    if (fs.existsSync(assetsDir)) {
      instance.use('/assets', express.static(assetsDir, {
        immutable: true,
        maxAge: '1y',
        fallthrough: false
      }));
    }

    instance.use(express.static(frontendDistDir, {
      index: false,
      maxAge: '1h'
    }));

    instance.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return next();
      }
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      return res.sendFile(frontendIndexFile);
    });
  }

  // Fallback for unmapped routes
  instance.use(notFoundHandler);

  // Centralized error handling middleware
  instance.use(errorHandler);

  return instance;
}

const app = createApp();

export default app;
