import nodemailer, { Transporter } from 'nodemailer'
import { logger } from '@src/logger'
import { EnvLocals } from '@src/providers'

let transporter: Transporter | null = null

const getTransporter = (env: EnvLocals): Transporter => {
  if (transporter) return transporter
  transporter = nodemailer.createTransport({
    host: env.getSmtpHost,
    port: env.getSmtpPort,
    secure: env.getSmtpPort === 465,
    auth: {
      user: env.getSmtpUser,
      pass: env.getSmtpPass,
    },
  })
  return transporter
}

export class Mailer {
  private env = new EnvLocals()

  public async sendOtpEmail(to: string, otp: string): Promise<void> {
    logger.info(`Send OTP Email starts`, { __filename })
    try {
      const minutes = this.env.getOtpExpiresMinutes
      await getTransporter(this.env).sendMail({
        from: this.env.getSmtpFrom,
        to,
        subject: 'Your MCQ Platform verification code',
        text: `Your verification code is ${otp}. It expires in ${minutes} minutes.`,
        html: `<p>Your verification code is <b>${otp}</b>.</p><p>It expires in ${minutes} minutes.</p>`,
      })
      logger.info(`OTP email sent to ${to}`, { __filename })
    } catch (err) {
      logger.error(`Error sending OTP email to ${to}: ${err}`, { __filename })
      throw err
    }
  }

  public async sendResetPasswordEmail(to: string, resetLink: string): Promise<void> {
    logger.info(`Send Reset Password Email starts`, { __filename })
    try {
      const minutes = this.env.getResetTokenExpiresMinutes
      await getTransporter(this.env).sendMail({
        from: this.env.getSmtpFrom,
        to,
        subject: 'Reset your MCQ Platform password',
        text: `Reset your password using this link: ${resetLink}. It expires in ${minutes} minutes. If you did not request this, ignore this email.`,
        html: `<p>Reset your password using the link below.</p><p><a href="${resetLink}">${resetLink}</a></p><p>It expires in ${minutes} minutes. If you did not request this, ignore this email.</p>`,
      })
      logger.info(`Reset password email sent to ${to}`, { __filename })
    } catch (err) {
      logger.error(`Error sending reset password email to ${to}: ${err}`, { __filename })
      throw err
    }
  }
}
