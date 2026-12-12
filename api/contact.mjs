import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { makeMessage, makeConfirmation } from '../lib/contact-message.mjs';
import { credentialsFromEnvironment } from '../lib/ses-credentials.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (req.body?.website) return res.status(200).json({ ok: true });
  let message, confirmation;
  try { message = makeMessage(req.body); confirmation = makeConfirmation(req.body); }
  catch { return res.status(400).json({ error: 'Invalid form data' }); }
  const credentials = credentialsFromEnvironment(process.env);
  if (!credentials) return res.status(503).json({ error: 'Service unavailable' });
  const client = new SESv2Client({ region: 'ap-southeast-2', credentials });
  try {
    await client.send(new SendEmailCommand(message));
  } catch {
    return res.status(503).json({ error: 'Service unavailable' });
  }
  // The request reached Innow; a failed receipt (for example while SES is still in the sandbox) must not fail it.
  try {
    await client.send(new SendEmailCommand(confirmation));
  } catch (error) {
    console.error('contact confirmation not sent:', error?.name);
  }
  return res.status(200).json({ ok: true });
}
