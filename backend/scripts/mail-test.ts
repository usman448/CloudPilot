/**
 * Sends ONE test e-mail through the same code path as invitations and password resets.
 *   npm run mail:test -- you@example.com
 */
import { env } from '../src/config/env.js'
import { mailConfigured, sendMail } from '../src/services/mailer.js'

const to = process.argv[2]
if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
  console.error('Usage: npm run mail:test -- you@example.com')
  process.exit(1)
}

if (!mailConfigured()) {
  const missing = (['EMAILJS_SERVICE_ID', 'EMAILJS_TEMPLATE_ID', 'EMAILJS_PUBLIC_KEY', 'EMAILJS_PRIVATE_KEY'] as const).filter((k) => !env[k])
  console.error(`EmailJS is not configured. Missing in backend/.env: ${missing.join(', ')}`)
  process.exit(1)
}

console.log(`Sending a test e-mail to ${to} ...`)
const result = await sendMail({
  toEmail: to,
  toName: 'there',
  subject: 'CloudPilot test e-mail',
  message: 'If you can read this, e-mail works. Team invitations and password-reset links will arrive the same way.',
  actionLabel: 'Open CloudPilot',
  actionLink: env.APP_URL,
})
console.log(result.sent ? 'Sent. Check the inbox (and the spam folder).' : `FAILED: ${result.error}`)
process.exit(result.sent ? 0 : 1)
