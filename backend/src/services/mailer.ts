import { env } from '../config/env.js'

/*
 * E-mail through EmailJS's REST API, called FROM THE SERVER (keys never reach the browser).
 * One generic EmailJS template is used for every mail. Template variables:
 *   {{to_email}} {{to_name}} {{subject}} {{message}} {{action_label}} {{action_link}} {{workspace}}
 * In the EmailJS dashboard: Account -> Security -> enable "Allow EmailJS API for non-browser applications".
 */

export interface MailInput {
  toEmail: string
  toName: string
  subject: string
  message: string
  actionLabel: string
  actionLink: string
}

export const mailConfigured = () =>
  Boolean(env.EMAILJS_SERVICE_ID && env.EMAILJS_TEMPLATE_ID && env.EMAILJS_PUBLIC_KEY && env.EMAILJS_PRIVATE_KEY)

export async function sendMail(mail: MailInput): Promise<{ sent: boolean; error?: string }> {
  if (!mailConfigured()) {
    if (!env.isProduction) console.log(`[mail] EmailJS not configured. Would send "${mail.subject}" to ${mail.toEmail}: ${mail.actionLink}`)
    return { sent: false, error: 'E-mail service is not configured on the server.' }
  }
  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({
        service_id: env.EMAILJS_SERVICE_ID,
        template_id: env.EMAILJS_TEMPLATE_ID,
        user_id: env.EMAILJS_PUBLIC_KEY,
        accessToken: env.EMAILJS_PRIVATE_KEY,
        template_params: {
          to_email: mail.toEmail,
          to_name: mail.toName,
          subject: mail.subject,
          message: mail.message,
          action_label: mail.actionLabel,
          action_link: mail.actionLink,
          workspace: 'CloudPilot',
        },
      }),
    })
    if (!res.ok) {
      const body = (await res.text()).slice(0, 200)
      console.error(`[mail] EmailJS responded ${res.status}: ${body}`)
      // Turn EmailJS's terse answers into the exact thing to fix.
      const hint = /non-browser/i.test(body)
        ? ' -> EmailJS dashboard: Account -> Security -> enable "Allow EmailJS API for non-browser applications".'
        : /service id/i.test(body) ? ' -> EMAILJS_SERVICE_ID is wrong (copy it from Email Services).'
        : /template id|template.*not found/i.test(body) ? ' -> EMAILJS_TEMPLATE_ID is wrong (copy it from Email Templates).'
        : /public key|user_id|user id/i.test(body) ? ' -> EMAILJS_PUBLIC_KEY is wrong (Account -> General).'
        : /private key|access token|accesstoken/i.test(body) ? ' -> EMAILJS_PRIVATE_KEY is wrong or was regenerated (Account -> Security).'
        : /recipient|to_email|address is empty/i.test(body) ? ' -> In the template, set "To Email" to {{to_email}}.'
        : ''
      return { sent: false, error: `EmailJS error ${res.status}: ${body}${hint}` }
    }
    return { sent: true }
  } catch (err) {
    console.error('[mail] EmailJS request failed', err)
    return { sent: false, error: 'Could not reach the e-mail service.' }
  }
}

export const inviteMail = (to: { email: string; name: string }, invitedBy: string, role: string, token: string): MailInput => ({
  toEmail: to.email,
  toName: to.name,
  subject: `${invitedBy} invited you to CloudPilot`,
  message: `${invitedBy} invited you to join the CloudPilot workspace as ${role}. This link works for 7 days.`,
  actionLabel: 'Accept invitation',
  actionLink: `${env.APP_URL.replace(/\/$/, '')}/accept-invite?token=${encodeURIComponent(token)}`,
})

export const resetMail = (to: { email: string; name: string }, token: string): MailInput => ({
  toEmail: to.email,
  toName: to.name,
  subject: 'Reset your CloudPilot password',
  message: 'We received a request to reset your password. This link works for 1 hour. If you did not ask for this, ignore this e-mail.',
  actionLabel: 'Reset password',
  actionLink: `${env.APP_URL.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(token)}`,
})
