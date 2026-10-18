const BOLTS = [
  { left: '8%', delay: '0ms' },
  { left: '18%', delay: '120ms' },
  { left: '29%', delay: '240ms' },
  { left: '40%', delay: '80ms' },
  { left: '52%', delay: '300ms' },
  { left: '64%', delay: '160ms' },
  { left: '76%', delay: '360ms' },
  { left: '88%', delay: '200ms' },
]

export default function BoltCelebration() {
  return (
    <div className="absolute inset-x-0 top-0 h-64 overflow-hidden" aria-hidden="true">
      {BOLTS.map((bolt, index) => (
        <span key={index} className="bolt-rain" style={{ left: bolt.left, animationDelay: bolt.delay }}>
          ⚡
        </span>
      ))}
    </div>
  )
}
