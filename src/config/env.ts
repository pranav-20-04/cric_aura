import dotenv from 'dotenv';
import path from 'path';

// Load .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

interface Config {
  nodeEnv: 'development' | 'production' | 'test';
  port: number;
  mongoUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  mlServiceUrl: string;
  logLevel: string;
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
}

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getEnvVarAsInt(key: string, defaultValue?: number): number {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue === undefined) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
    return defaultValue;
  }
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a valid integer`);
  }
  return parsed;
}

export const config: Config = {
  nodeEnv: getEnvVar('NODE_ENV', 'development') as Config['nodeEnv'],
  port: getEnvVarAsInt('PORT', 3000),
  mongoUri: getEnvVar('MONGODB_URI', 'mongodb://localhost:27017/cricket_auction'),
  jwtSecret: getEnvVar('JWT_SECRET'),
  jwtExpiresIn: getEnvVar('JWT_EXPIRES_IN', '24h'),
  mlServiceUrl: getEnvVar('ML_SERVICE_URL', 'http://localhost:8001'),
  logLevel: getEnvVar('LOG_LEVEL', 'info'),
  rateLimitWindowMs: getEnvVarAsInt('RATE_LIMIT_WINDOW_MS', 900000),
  rateLimitMaxRequests: getEnvVarAsInt('RATE_LIMIT_MAX_REQUESTS', 100),
};

export function isProduction(): boolean {
  return config.nodeEnv === 'production';
}

export function isDevelopment(): boolean {
  return config.nodeEnv === 'development';
}

export function isTest(): boolean {
  return config.nodeEnv === 'test';
}
