import { CorsOptions } from 'cors'

const rawOrigins = process.env.ALLOWED_ORIGINS
const origins: string | string[] = rawOrigins
  ? rawOrigins.split(',').map((o) => o.trim())
  : '*'

export const corsOptions: CorsOptions = {
  origin: origins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'ngrok-skip-browser-warning'],
  credentials: true,
}
