import { Link } from 'react-router-dom'
import { trackCustom } from '../lib/pixel'

// Plain starter-kit list for the tools demand test. Deliberately no
// product links or prices yet; ToolsLinkClick on /play is the signal,
// and ToolsItemTap counts people tapping a tool expecting a link.
const TOOLS = [
  ['Non-contact voltage tester', 'Confirms a wire is dead before you touch it. Use it every time.'],
  ['Outlet / GFCI tester', 'Plugs in and shows miswiring, open grounds and whether the GFCI trips.'],
  ['Digital multimeter', 'Measures voltage, continuity and resistance when the simple testers aren’t enough.'],
  ['Wire strippers', 'Strip insulation cleanly without nicking the copper. Get one marked for 10–18 AWG.'],
  ['Lineman’s pliers', 'Cut, twist and grip heavier wire.'],
  ['Needle-nose pliers', 'Bend hooks for terminal screws and reach into tight boxes.'],
  ['Insulated screwdrivers', 'Flat and Phillips, rated to 1000V, for devices and panel covers.'],
  ['Headlamp', 'The breaker is off, so the lights usually are too.'],
]

export default function ToolsPage() {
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
          The electrical starter kit
        </h1>
        <p className="text-sm mb-6" style={{ color: 'var(--ink-2)' }}>
          What you actually need for basic outlet, switch and fixture work.
        </p>
        <ul className="flex flex-col gap-3">
          {TOOLS.map(([name, why]) => (
            <li
              key={name}
              onClick={() => trackCustom('ToolsItemTap', { tool: name })}
              className="rounded-2xl p-4"
              style={{ border: '1px solid var(--border)' }}
            >
              <p className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>{name}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--ink-2)' }}>{why}</p>
            </li>
          ))}
        </ul>
        <p className="text-xs mt-6" style={{ color: 'var(--ink-3)' }}>
          Always shut off the breaker and test before touching wires. When in doubt, call a licensed electrician.
        </p>
      </div>
    </div>
  )
}
