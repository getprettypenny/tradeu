import OldLivingRoom, { hotspots as oldLivingHotspots } from '../components/scenes/OldLivingRoom'
import OldBasement, { hotspots as oldBasementHotspots } from '../components/scenes/OldBasement'
import OldBathroom, { hotspots as oldBathroomHotspots } from '../components/scenes/OldBathroom'

// Three rooms in a 1950s house. Doubles as the alternate ad intro (see
// GamePage's intro variant), so Room 1 is a guided tutorial with one
// violation and the totals match the modern intro: 1 + 2 + 2 = 5.
//
// `dailyNarrative` is the copy each room uses when it comes up as a
// Daily Inspection (lessons/daily.js), where there's no guide.
export const oldHouseLesson = {
  id: 'old-house',
  title: 'Old House',
  description:
    "Houses from the 1950s were wired without a ground wire, the safety path behind an outlet's third hole. Learn what's old but fine, and what's actually unsafe.",
  questions: [
    {
      id: 'old-living',
      type: 'inspect',
      jobLabel: 'Job: 1950s Living Room',
      // Ad traffic lands here with no Ready screen, so this line has to
      // say what the lesson is about as well as where to tap.
      narrative:
        "Old houses have no ground wire, so a modern-looking outlet can be the unsafe one. Start here: tap the three-prong outlet by the chair.",
      dailyNarrative: 'This 1950s house has no ground wires. 1 mistake is hiding in here.',
      completeMessage: "Nailed it! Old houses play by slightly different rules. You're catching on.",
      guideHotspotId: 'old-living-three-prong',
      Scene: OldLivingRoom,
      hotspots: oldLivingHotspots,
    },
    {
      id: 'old-basement',
      type: 'inspect',
      jobLabel: 'Job: Basement Walkthrough',
      narrative: 'Every lighting circuit down here is 14-gauge wire. 2 mistakes are hiding. Old ≠ wrong.',
      dailyNarrative: 'Every lighting circuit down here is 14-gauge wire. 2 mistakes are hiding.',
      completeMessage: 'Basement cleared. You know the difference between old and unsafe.',
      Scene: OldBasement,
      hotspots: oldBasementHotspots,
      // First room without a guide, so help arrives sooner than usual
      // (same as the modern intro's kitchen).
      nudgeAfterMs: 4000,
      showMeAfterMs: 10000,
    },
    {
      id: 'old-bathroom',
      type: 'inspect',
      jobLabel: 'Job: Bathroom Refresh',
      narrative: 'You swapped the outlet by the sink and took down the old ceiling light. Check your work.',
      dailyNarrative: 'Someone swapped the outlet by the sink and took down the old ceiling light. 2 mistakes.',
      completeMessage: 'Refresh passes inspection. Great eye!',
      Scene: OldBathroom,
      hotspots: oldBathroomHotspots,
    },
  ],
}
