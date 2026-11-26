// The Daily Inspection email: one Lambda with three jobs.
//
//   1. Every morning (EventBridge Scheduler, see daily-email.yaml) it
//      emails today's room link to everyone on public.daily_subscribers
//      who hasn't unsubscribed and hasn't already had today's email.
//   2. Its function URL is the unsubscribe link in every email: a GET
//      shows a confirmation button, a POST (the button, or Gmail's and
//      Yahoo's one-click unsubscribe) unsubscribes.
//   3. A test send to one address, run by hand from scripts/daily-email.sh.
//
// Scheduled and test runs must carry RUN_KEY, so a stranger who finds
// the function can't trigger a mailing.
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2'
import { LambdaClient, GetFunctionUrlConfigCommand } from '@aws-sdk/client-lambda'
import { readFileSync } from 'node:fs'

// Copied from src/lessons/path-titles.json by scripts/daily-email.sh.
const PATH = JSON.parse(readFileSync(new URL('./path-titles.json', import.meta.url), 'utf8'))

const { SUPABASE_URL, SUPABASE_SERVICE_KEY, FROM_ADDRESS, MAILING_ADDRESS, RUN_KEY, AWS_LAMBDA_FUNCTION_NAME } = process.env

const SITE = 'https://tradeuni.app'
// Must match FIRST_DAY in src/lessons/daily.js.
const FIRST_DAY = '2026-10-24'

const ses = new SESv2Client({})
const lambda = new LambdaClient({})

// ---------- dates (same numbering as the game) ----------

// The schedule runs at 11:00 UTC, which is the same calendar day in
// every US time zone, so the UTC date is "today" for everyone.
function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function dailyNumber(dateKey) {
  const days = Math.round((Date.parse(`${dateKey}T00:00:00Z`) - Date.parse(`${FIRST_DAY}T00:00:00Z`)) / 86400000)
  return Math.max(1, days + 1)
}

function isInspectionDay(dateKey) {
  return new Date(`${dateKey}T12:00:00Z`).getUTCDay() === 6
}

// ---------- Supabase (REST, service key: skips row level security) ----------

async function supabase(path, init = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_SERVICE_KEY,
      // Legacy service_role keys are JWTs and go in Authorization too; the
      // newer sb_secret_ keys must not (they aren't JWTs).
      ...(SUPABASE_SERVICE_KEY.startsWith('eyJ') ? { Authorization: `Bearer ${SUPABASE_SERVICE_KEY}` } : {}),
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`)
  return res.status === 204 ? null : res.json()
}

const dueToday = (today) =>
  supabase(
    `daily_subscribers?select=email,unsubscribe_token,path_start&unsubscribed_at=is.null&or=(last_sent_on.is.null,last_sent_on.lt.${today})`,
  )

const markSent = (email, today) =>
  supabase(`daily_subscribers?email=eq.${encodeURIComponent(email)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ last_sent_on: today }),
  })

const unsubscribe = (token) =>
  supabase(`daily_subscribers?unsubscribe_token=eq.${encodeURIComponent(token)}&unsubscribed_at=is.null`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ unsubscribed_at: new Date().toISOString() }),
  })

// ---------- the email ----------

let ownUrl
async function functionUrl() {
  if (!ownUrl) {
    const out = await lambda.send(new GetFunctionUrlConfigCommand({ FunctionName: AWS_LAMBDA_FUNCTION_NAME }))
    ownUrl = out.FunctionUrl
  }
  return ownUrl
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function content(today) {
  const number = dailyNumber(today)
  const saturday = isInspectionDay(today)
  const link = `${SITE}/daily?utm_source=email&utm_medium=daily&utm_campaign=daily-email&utm_content=${number}`
  return {
    subject: saturday
      ? `⭐ Inspection Day #${number}: 2 rooms, double XP`
      : `⚡ Daily Inspection #${number} is live`,
    headline: saturday ? "It's Inspection Day!" : "Today's room is ready.",
    line: saturday
      ? 'Two rooms back to back, double XP, and two tools to earn. Can you find every violation?'
      : 'Something in this room would fail inspection. Can you spot it? Takes about 2 minutes.',
    button: saturday ? 'Start Inspection Day' : "Play today's room",
    link,
  }
}

// A path subscriber's email for their day `n` (they started on
// day 1 at signup, so the first email is day 2).
function pathContent(n) {
  const meta = PATH.days[n - 1]
  return {
    subject: `⚡ Day ${n} of ${PATH.length}: ${meta.title}`,
    headline: `Day ${n}: ${meta.title}`,
    line: meta.teaser,
    button: `Start Day ${n}`,
    link: `${SITE}/learn?day=${n}&utm_source=email&utm_medium=path&utm_campaign=path-email&utm_content=day${n}`,
    footer: `You get this because you started ${PATH.length} Days of Electricity on TradeUni.`,
  }
}

// Which day a path subscriber is on, or null when there's nothing to
// send: before day 2, after the last day, or a day not written yet.
function pathDayFor(start, today) {
  const n = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000) + 1
  if (n < 2 || n > PATH.length) return null
  if (!PATH.days[n - 1]) {
    console.error('path day not written yet', n)
    return null
  }
  return n
}

function render(c, unsubUrl) {
  const text = [
    c.headline,
    '',
    c.line,
    '',
    `${c.button}: ${c.link}`,
    '',
    'Keep your streak going! 🔥',
    '',
    '--',
    c.footer ?? 'You get this because you signed up for the TradeUni daily room.',
    `Unsubscribe: ${unsubUrl}`,
    MAILING_ADDRESS,
  ].join('\n')

  const html = `<!doctype html><html><body style="margin:0;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;color:#1a1d21">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px">
<tr><td style="padding:28px 24px">
<p style="margin:0 0 4px;font-size:12px;font-weight:bold;letter-spacing:1px;color:#8a8f98">TRADEUNI</p>
<h1 style="margin:0 0 12px;font-size:24px">${escapeHtml(c.headline)}</h1>
<p style="margin:0 0 24px;font-size:16px;line-height:1.5;color:#3d424a">${escapeHtml(c.line)}</p>
<a href="${c.link}" style="display:block;background:#ffd21f;color:#090b0e;text-align:center;font-weight:bold;font-size:16px;padding:14px 20px;border-radius:12px;text-decoration:none">${escapeHtml(c.button)}</a>
<p style="margin:20px 0 0;font-size:14px;color:#3d424a">Keep your streak going! 🔥</p>
</td></tr></table>
<p style="max-width:480px;margin:16px auto 0;font-size:11px;line-height:1.5;color:#8a8f98">
${escapeHtml(c.footer ?? 'You get this because you signed up for the TradeUni daily room.')}
<a href="${unsubUrl}" style="color:#8a8f98">Unsubscribe</a><br>${escapeHtml(MAILING_ADDRESS)}</p>
</td></tr></table></body></html>`
  return { text, html }
}

// Raw MIME, so the one-click unsubscribe headers go out exactly as written.
function mime({ to, subject, text, html, unsubUrl }) {
  const b64 = (s) => Buffer.from(s, 'utf8').toString('base64').replace(/.{76}/g, '$&\r\n')
  const boundary = `tu-${Math.random().toString(36).slice(2)}`
  return [
    `From: ${FROM_ADDRESS}`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`,
    'MIME-Version: 1.0',
    `List-Unsubscribe: <${unsubUrl}>`,
    'List-Unsubscribe-Post: List-Unsubscribe=One-Click',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(text),
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(html),
    `--${boundary}--`,
    '',
  ].join('\r\n')
}

async function sendOne(to, token, today, pathDay = null) {
  const unsubUrl = `${await functionUrl()}?t=${encodeURIComponent(token)}`
  const c = pathDay ? pathContent(pathDay) : content(today)
  const { text, html } = render(c, unsubUrl)
  const raw = mime({ to, subject: c.subject, text, html, unsubUrl })
  await ses.send(new SendEmailCommand({ Content: { Raw: { Data: Buffer.from(raw) } } }))
}

async function sendDaily() {
  const today = todayKey()
  const due = await dueToday(today)
  let sent = 0
  const failed = []
  let skipped = 0
  for (const sub of due) {
    const day = sub.path_start ? pathDayFor(sub.path_start, today) : null
    if (sub.path_start && !day) {
      skipped++
      continue
    }
    try {
      await sendOne(sub.email, sub.unsubscribe_token, today, day)
      await markSent(sub.email, today)
      sent++
    } catch (err) {
      failed.push(sub.email)
      console.error('send failed', sub.email, err.message)
    }
  }
  console.log(JSON.stringify({ today, due: due.length, sent, skipped, failed: failed.length }))
  return { today, due: due.length, sent, skipped, failed: failed.length }
}

// ---------- unsubscribe page (function URL) ----------

function page(body, status = 200) {
  return {
    statusCode: status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
    body: `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>TradeUni</title></head>
<body style="margin:0;background:#0b0d10;color:#f4f1ea;font-family:Arial,Helvetica,sans-serif;display:flex;justify-content:center">
<div style="max-width:400px;padding:48px 20px;text-align:center">${body}</div></body></html>`,
  }
}

async function handleUnsubscribe(event) {
  const token = event.queryStringParameters?.t ?? ''
  if (!/^[0-9a-f-]{36}$/i.test(token)) return page('<p>That unsubscribe link looks incomplete.</p>', 400)
  if (event.requestContext.http.method === 'POST') {
    await unsubscribe(token)
    return page(
      `<h1 style="font-size:22px">You're unsubscribed.</h1><p style="color:#aab0b8">No more daily rooms by email. The game is still at <a href="${SITE}/play" style="color:#ffd21f">tradeuni.app</a> whenever you want it.</p>`,
    )
  }
  // A GET only asks, so link scanners that open every URL in an email
  // don't unsubscribe people by accident.
  return page(
    `<h1 style="font-size:22px">Stop the daily room emails?</h1>
<form method="post" action="?t=${token}"><button type="submit" style="margin-top:16px;background:#ffd21f;color:#090b0e;border:0;border-radius:12px;padding:14px 24px;font-weight:bold;font-size:16px">Unsubscribe</button></form>`,
  )
}

export async function handler(event) {
  if (event.requestContext?.http) return handleUnsubscribe(event)
  if (!RUN_KEY || event.key !== RUN_KEY) throw new Error('Missing or wrong run key')
  if (event.action === 'send') return sendDaily()
  if (event.action === 'test' && event.to) {
    await sendOne(event.to, '00000000-0000-0000-0000-000000000000', event.date ?? todayKey(), event.day ?? null)
    return { tested: event.to }
  }
  throw new Error(`Unknown action: ${event.action}`)
}
