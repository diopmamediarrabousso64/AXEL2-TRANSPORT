import winston from 'winston'

const { combine, timestamp, json, colorize, printf } = winston.format

const consoleFormat = printf(({ level, message, timestamp, ...metadata }) => {
    let msg = `${timestamp} [${level}]: ${message}`
    if (Object.keys(metadata).length > 0) {
        msg += ` ${JSON.stringify(metadata)}`
    }
    return msg
})

export const logger = winston.createLogger({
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
        new winston.transports.File({
            filename: 'logs/error.log',
            level: 'error'
        }),
        new winston.transports.File({
            filename: 'logs/combined.log'
        }),
    ],
})

/**
 * Log API activity with metadata
 */
export function logApiActivity(action: string, metadata: any) {
    logger.info(`API_ACTIVITY: ${action}`, metadata)
}
