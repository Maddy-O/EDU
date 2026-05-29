import chalk from 'chalk'
import winston from 'winston'

const isDev = process.env.NODE_ENV === 'DEVELOPMENT'

const baseName = (fp?: string): string => {
  if (!fp) return ''
  const parts = String(fp).split(/[\\/]/)
  return parts[parts.length - 1]
}

const devFormat = winston.format.printf(({ level, message, timestamp, __filename }) => {
  const file = chalk.cyan(baseName(__filename as string))
  return `${chalk.gray(timestamp)} ${level} [${file}] ${message}`
})

const prodFormat = winston.format.printf(({ level, message, timestamp, __filename }) => {
  return `${timestamp} ${level} [${baseName(__filename as string)}] ${message}`
})

export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    isDev ? winston.format.colorize() : winston.format.uncolorize(),
    isDev ? devFormat : prodFormat,
  ),
  transports: [new winston.transports.Console()],
})
