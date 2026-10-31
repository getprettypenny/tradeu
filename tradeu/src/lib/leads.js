import { submitLead } from './formspree'
import { trackLead } from './pixel'
import { saveLeadCaptured } from './progress'
import { isSyncAvailable, sendMagicLink } from './supabase'

// The one way every signup form hands over an email (landing page,
// end-of-intro capture sheet, end-of-path signup card), so they all
// behave the same:
//
// 1. Formspree gets the lead. If that fails, this throws and the form
//    shows its own error -- nothing else happens.
// 2. The lead counts from that moment: Meta's Lead event fires and this
//    browser is remembered as captured.
// 3. A Supabase sign-in link goes out so progress follows them across
//    devices. Best-effort only: a missing config or Supabase's email
//    rate limit never blocks the signup.
//
// `lead.source` names the form (it's also the Lead event's content_name).
export async function captureLead(lead) {
  await submitLead(lead)
  trackLead(lead.source)
  saveLeadCaptured()
  // Not awaited: players were leaving while it sent, before the card
  // could report the signup.
  if (isSyncAvailable()) sendMagicLink(lead.email).catch(() => {})
}
