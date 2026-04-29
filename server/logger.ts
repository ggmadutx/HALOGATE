import winston from 'winston';
import { maskPii, maskPiiInObject } from './lib/piiMasking';

const { combine, timestamp, printf, colorize, json, errors } = winston.format;

const piiMaskFormat = winston.format((info) => {
  if (typeof info.message === 'string') {
    info.message = maskPii(info.message);
  }
  
  const keysToMask = Object.keys(info).filter(
    key => !['level', 'message', 'timestamp', 'service', 'requestId'].includes(key)
  );
  
  for (const key of keysToMask) {
    if (typeof info[key] === 'string') {
      info[key] = maskPii(info[key]);
    } else if (typeof info[key] === 'object' && info[key] !== null) {
      try {
        info[key] = maskPiiInObject(info[key] as Record<string, unknown>);
      } catch {
      }
    }
  }
  
  return info;
});

const customFormat = printf(({ level, message, timestamp, requestId, service, ...metadata }) => {
  let msg = `${timestamp} [${level}]`;
  if (service) msg += ` [${service}]`;
  if (requestId) msg += ` [${requestId}]`;
  msg += ` ${message}`;
  
  const metaStr = Object.keys(metadata).length ? JSON.stringify(metadata) : '';
  if (metaStr) msg += ` ${metaStr}`;
  
  return msg;
});

const developmentFormat = combine(
  errors({ stack: true }),
  piiMaskFormat(),
  colorize(),
  timestamp({ format: 'HH:mm:ss.SSS' }),
  customFormat
);

const productionFormat = combine(
  errors({ stack: true }),
  piiMaskFormat(),
  timestamp(),
  json()
);

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  format: process.env.NODE_ENV === 'production' ? productionFormat : developmentFormat,
  defaultMeta: { service: 'halogate' },
  transports: [
    new winston.transports.Console()
  ]
});

export function createChildLogger(meta: Record<string, any>) {
  return logger.child(meta);
}

export function logRequest(req: any, message: string, level: 'info' | 'debug' | 'warn' | 'error' = 'info') {
  const logData = {
    requestId: req.headers['x-request-id'] || 'unknown',
    method: req.method,
    path: req.path,
    userId: req.user?.id || 'anonymous'
  };
  logger.log(level, message, logData);
}

export default logger;
