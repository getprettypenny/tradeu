import Bathroom, { hotspots as bathroomHotspots } from '../components/scenes/Bathroom'
import Kitchen, { hotspots as kitchenHotspots } from '../components/scenes/Kitchen'
import Bedroom, { hotspots as bedroomHotspots } from '../components/scenes/Bedroom'
import Garage, { hotspots as garageHotspots } from '../components/scenes/Garage'

export const electricalBasicsLesson = {
  id: 'electrical-basics',
  title: 'Spot the Violation',
  description: 'Four rooms, a few mistakes hiding in each. Can you find them?',
  questions: [
    {
      id: 'bathroom',
      type: 'inspect',
      jobLabel: 'Job: Bathroom Install',
      narrative: "You just wired this bathroom. Start here: tap the outlet right next to the sink.",
      dailyNarrative: 'A fresh bathroom install. 1 mistake is hiding in here.',
      completeMessage: 'Nailed it! You just spotted your first code violation.',
      // Tutorial room: this hotspot gets the "tap here" ring from the
      // very first second instead of after the usual idle delay.
      guideHotspotId: 'bathroom-sink-outlet',
      Scene: Bathroom,
      hotspots: bathroomHotspots,
    },
    {
      id: 'kitchen',
      type: 'inspect',
      jobLabel: 'Job: Kitchen Install',
      narrative: 'Your turn: 2 mistakes are hiding in this kitchen. Tap anything that looks off.',
      dailyNarrative: '2 mistakes are hiding in this kitchen. Tap anything that looks off.',
      completeMessage: 'Nice! The kitchen circuit is clean.',
      Scene: Kitchen,
      hotspots: kitchenHotspots,
      // First room without a guide, so help arrives sooner than usual.
      nudgeAfterMs: 4000,
      showMeAfterMs: 10000,
    },
    {
      id: 'bedroom',
      type: 'inspect',
      jobLabel: 'Job: Ceiling Fan Upgrade',
      narrative: 'You just hung a new ceiling fan. Check the room over before you call it done.',
      completeMessage: "Fan's good to go. No mistakes left.",
      Scene: Bedroom,
      hotspots: bedroomHotspots,
    },
    {
      id: 'garage',
      type: 'inspect',
      jobLabel: 'Job: Garage Workshop',
      narrative: 'Last stop: the garage. Tap anything that would fail inspection.',
      completeMessage: 'Garage is up to code. Great work!',
      Scene: Garage,
      hotspots: garageHotspots,
    },
  ],
}

// The ad-traffic intro on /play stops at three rooms: every extra room
// before the capture sheet is one more place to lose someone, and the
// funnel data already showed steep losses inside the first room. The
// Garage stays in the full lesson on the home path. Same lesson id, so
// finishing the intro still counts as finishing this lesson.
export const adIntroLesson = {
  ...electricalBasicsLesson,
  description: 'Three rooms, a few mistakes hiding in each. Can you find them?',
  questions: electricalBasicsLesson.questions.filter((q) => q.id !== 'garage'),
}
