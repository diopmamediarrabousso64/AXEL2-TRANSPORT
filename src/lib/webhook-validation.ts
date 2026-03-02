import crypto from 'crypto'

export function validateWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const hmac = crypto.createHmac('sha256', secret)
  const digest = hmac.update(payload).digest('hex')
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest))
}

export function validateWaveWebhook(body: any, signature: string): boolean {
  const secret = process.env.WAVE_WEBHOOK_SECRET
  if (!secret) return false
  return validateWebhookSignature(JSON.stringify(body), signature, secret)
}

export function validateOrangeMoneyWebhook(body: any, signature: string): boolean {
  const secret = process.env.ORANGE_MONEY_WEBHOOK_SECRET
  if (!secret) return false
  return validateWebhookSignature(JSON.stringify(body), signature, secret)
}
