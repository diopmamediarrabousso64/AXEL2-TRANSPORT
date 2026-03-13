/**
 * logger.ts
 * Browser-safe logger that uses winston on server-side 
 * and console on client-side to avoid 'fs' module errors.
 */

const isBrowser = typeof window !== 'undefined';

let logger: any;

if (!isBrowser) {
    // Dynamic import to prevent bundler from including winston in browser chunks
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const winston = require('winston');
    const { combine, timestamp, json, colorize, printf } = winston.format;

    const consoleFormat = printf(({ level, message, timestamp, ...metadata }: any) => {
        let msg = `${timestamp} [${level}]: ${message}`;
        if (Object.keys(metadata).length > 0) {
            msg += ` ${JSON.stringify(metadata)}`;
        }
        return msg;
    });

    logger = winston.createLogger({
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
        format: combine(
            timestamp(),
            json()
        ),
        transports: [
            new winston.transports.Console({
                format: combine(
                    colorize(),
                    timestamp({ format: 'HH:mm:ss' }),
                    consoleFormat
                ),
            }),
            // File transports only allowed on server
            new winston.transports.File({
                filename: 'logs/error.log',
                level: 'error'
            }),
            new winston.transports.File({
                filename: 'logs/combined.log'
            }),
        ],
    });
} else {
    // Browser-side dummy logger
    logger = {
        info: (message: string, ...args: any[]) => console.log(`[INFO] ${message}`, ...args),
        error: (error: any, ...args: any[]) => console.error(`[ERROR]`, error, ...args),
        debug: (message: string, ...args: any[]) => console.debug(`[DEBUG] ${message}`, ...args),
        warn: (message: string, ...args: any[]) => console.warn(`[WARN] ${message}`, ...args),
    };
}

export { logger };

/**
 * Log API activity with metadata
 */
export function logApiActivity(action: string, metadata: any) {
    logger.info(`API_ACTIVITY: ${action}`, metadata);
}
