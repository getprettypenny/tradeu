import { Link } from 'react-router-dom'

// Plain-language policy covering what the site actually collects today:
// lead forms (Formspree), accounts (Supabase), the Meta Pixel, and game
// progress in localStorage. Update it whenever any of those change.
const CONTACT_EMAIL = 'hello@tradeuni.app'
const EFFECTIVE_DATE = 'October 31, 2026'

const SECTIONS = [
  {
    title: 'What we collect',
    items: [
      'What you type into our forms: your email, and depending on the form, your name, ZIP code, which trade interests you and where you are in deciding.',
      'Your game results, such as your score in the intro rooms, and what brought you here if you tell us (DIY, hobby or studying to be an electrician).',
      'How you found us: if you arrived from an ad or link, the campaign tags in that link (for example utm_source).',
      'How you use the game: which rooms you start and finish, and taps on hints and buttons. These are sent to Meta through the Meta Pixel (see below).',
      'Game progress (bolts, XP, completed lessons, streak, daily results and toolbox) saved in your browser, and in your account if you sign in.',
    ],
  },
  {
    title: 'How we use it',
    items: [
      'To match you with trade training programs near you, when you ask us to.',
      'To email you a sign-in link that saves your progress across devices.',
      'To send you updates about TradeUni, such as new rooms. Every email lets you unsubscribe.',
      'To understand which parts of the game work and to measure our ads.',
    ],
  },
  {
    title: 'Who we share it with',
    items: [
      'Training programs, only if you ask. Giving us your email to save your progress does not share it with anyone. If you tap "Match me with programs" or ask to be matched on another form, we share your email, ZIP code, trade interest, score and what brought you here with trade schools and training programs near you. They may contact you about their programs, and they may pay us for the introduction. Under some state laws, that counts as a "sale" of personal information. You can opt out at any time (see "Your choices").',
      'Meta (Facebook and Instagram). The Meta Pixel on this site tells Meta when you visit and what you do in the game, so we can measure and improve our ads. Meta may use this to show you ads. You can control this in your Facebook ad settings.',
      'Service providers that run the site for us: Formspree (receives form submissions), Supabase (accounts and saved progress), Amazon Web Services (hosting and email delivery). They only use your data to provide their service to us.',
      'If the law requires it, or to protect TradeUni and its users.',
    ],
  },
  {
    title: 'Your choices',
    items: [
      `Opt out of sharing or sale: email ${CONTACT_EMAIL} with "Do not sell or share my personal information" and we will stop sharing your information with training programs and for advertising.`,
      `See, correct or delete your data: email ${CONTACT_EMAIL} and we will respond within 45 days. We will not treat you differently for asking.`,
      'Clear game progress on this device by clearing this site’s data in your browser settings.',
      'California residents have these rights under the CCPA/CPRA; many other states give similar rights, and we honor these requests from everyone.',
    ],
  },
  {
    title: 'Kids',
    items: ['TradeUni is meant for adults and teens 16 and older. We do not knowingly collect information from children under 13.'],
  },
  {
    title: 'How long we keep it',
    items: [
      'We keep your information while you have an account or until you ask us to delete it. Training programs that receive your information keep it under their own privacy policies.',
    ],
  },
]

export default function PrivacyPage() {
  return (
    <div className="min-h-screen w-full flex justify-center md:py-8 md:px-4" style={{ background: 'var(--frame)' }}>
      <div
        className="relative w-full max-w-[430px] min-h-screen md:min-h-0 flex flex-col md:rounded-[2.5rem] md:shadow-2xl md:border px-5 py-8"
        style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <Link to="/play" className="text-sm mb-4" style={{ color: 'var(--ink-2)' }}>
          ← Back to the game
        </Link>
        <h1 className="text-2xl mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Privacy policy
        </h1>
        <p className="text-xs mb-6" style={{ color: 'var(--ink-3)' }}>
          Effective {EFFECTIVE_DATE}
        </p>
        <p className="text-sm mb-6" style={{ color: 'var(--ink-2)' }}>
          TradeUni (tradeuni.app) is a free game for learning the trades. This page explains what information we
          collect, why, and who we share it with.
        </p>
        {SECTIONS.map((section) => (
          <section key={section.title} className="mb-6">
            <h2 className="text-base font-semibold mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              {section.title}
            </h2>
            <ul className="flex flex-col gap-2 list-disc pl-5">
              {section.items.map((item) => (
                <li key={item} className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
          Questions or requests: <span style={{ color: 'var(--ink)' }}>{CONTACT_EMAIL}</span>
        </p>
        <p className="text-xs mt-2" style={{ color: 'var(--ink-3)' }}>
          TradeUni · Santa Monica, CA. If this policy changes, we will update the date above.
        </p>
      </div>
    </div>
  )
}
