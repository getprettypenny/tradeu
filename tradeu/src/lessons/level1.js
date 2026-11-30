import { electricalBasicsLesson } from './electricalBasics'
import { guess, math, onTheJob, passFail, sortIt, tapIt, wire } from './games'
import TrippedBreaker from '../components/pictures/TrippedBreaker'
import OutletScrews from '../components/pictures/OutletScrews'
import LivingRoom, { hotspots as livingRoomHotspots } from '../components/scenes/LivingRoom'
import LaundryRoom, { hotspots as laundryHotspots } from '../components/scenes/LaundryRoom'
import Basement, { hotspots as basementHotspots } from '../components/scenes/Basement'
import KidsRoom, { hotspots as kidsRoomHotspots } from '../components/scenes/KidsRoom'

// Level 1, Lessons 1-5, in the all-play format (docs/lesson-outlines.md).
// Every step is a game and the explanation does the teaching, in the
// voice of a friendly electrician: one sentence (two only when the why
// needs it), plain words, the trick pros use. It reads right whether the
// player got it or not (the right/wrong line above it is AnswerFeedback's).
// Wrong options are mistakes a real person might make, never jokes, and
// the right answer moves around.
// Lines marked REVIEW are code rules a licensed electrician should confirm.

const room = (id) => electricalBasicsLesson.questions.find((q) => q.id === id)

// A room to inspect, built from a scene and its hotspots.
const inspect = (id, jobLabel, narrative, Scene, hotspots, completeMessage) => ({
  id,
  type: 'inspect',
  jobLabel,
  narrative,
  Scene,
  hotspots,
  completeMessage,
})

// The story: you're a new apprentice, Volt is your sidekick, and each
// lesson is a job for a customer. Volt says the intro as the lesson
// opens (components/Lesson.jsx), and the customer turns up in the room
// and the On the Job question.
export const INTROS = {
  1: 'Hi, I’m Volt! I’ll be your sidekick. First job: the Parkers’ new house.',
  2: 'Mrs. Lopez’s living room keeps losing power. Let’s learn the math to find out why!',
  3: 'The Nguyens’ breaker trips every single morning. Let’s figure out why.',
  4: 'Mr. Bell wants new lights in his basement. First, you need to know your wires.',
  5: 'Priya’s lamp shocked her while it was switched off! Let’s look inside her outlets.',
}

// ---------- Lesson 1: Your first inspection ----------
// Where ad visitors land: straight into a room, three rooms in all.
export const lesson1 = [
  {
    ...room('bathroom'),
    jobLabel: 'The Parkers’ bathroom',
    narrative: 'You just landed your first electrical job! Check your work. Start here: tap the outlet next to the sink.',
  },
  passFail('l1-sink', ['🚰', '🔌'], 'A regular outlet, 2 feet from the kitchen sink', 'fail',
    'Outlets near water need GFCI, the kind with Test and Reset buttons that cut the power in a split second if someone gets shocked.'),
  { ...room('kitchen'), jobLabel: 'The Parkers’ kitchen' },
  passFail('l1-rug', ['🔌', '〰️', '🟫'], 'An extension cord running under a rug', 'fail',
    'A rug traps heat and hides wear, so the cord can overheat where nobody sees it.'),
  { ...room('garage'), jobLabel: 'The Parkers’ garage' },
  onTheJob('l1-job', 'Mr. Parker asks: “If something fails inspection, what happens?”', 'What do you tell them?',
    [['fine', 'They pay a fine and can leave it'], ['fix', 'It gets fixed, then inspected again'], ['sell', 'It only matters when they sell the house'], ['sticker', 'The inspector puts a warning sticker on it']],
    'fix', 'Failed work gets fixed and checked again, which is why pros inspect their own work first, like you just did.'),
]

// ---------- Lesson 2: Volts, amps and watts ----------
// Math, then a game that uses it, so it never reads like a worksheet.
export const lesson2 = [
  guess('l2-amps', '', 'Electricity works a lot like water in a garden hose. Volts are how hard the water pushes.', 'So what would amps be?',
    [['size', 'How wide the hose is'], ['push', 'How hard it pushes'], ['flow', 'How much water flows through'], ['long', 'How long the hose is']],
    'flow', 'Amps are how much electricity flows. Easy way to remember it: volts push, amps flow.'),
  guess('l2-watts', '', 'Watts are the total power something uses: the push and the flow together.', 'How do you get watts?',
    [['plus', 'Volts + amps'], ['times', 'Volts × amps'], ['divide', 'Volts ÷ amps'], ['minus', 'Volts − amps']],
    'times', 'Volts × amps = watts, the first formula every electrician learns.'),
  math('l2-microwave', 'A microwave says 1,200 watts on the back. Outlets in US homes are 120 volts.', 'How many amps does it pull?',
    [['100', '100 amps'], ['12', '12 amps'], ['10', '10 amps'], ['1', '1 amp']],
    '10', 'Watts ÷ volts = amps, so 1,200 ÷ 120 = 10. One microwave uses most of a circuit!'),
  sortIt('l2-sort', '', 'Lots of power, or very little?',
    [['big', 'Lots of power'], ['small', 'Very little']],
    [['heater', '🔥', 'Space heater', 'big'], ['charger', '📱', 'Phone charger', 'small'], ['toaster', '🍞', 'Toaster', 'big'], ['led', '💡', 'LED bulb', 'small'], ['hairdryer', '💨', 'Hair dryer', 'big'], ['clock', '⏰', 'Alarm clock', 'small']],
    'Pro shortcut: anything that makes heat is a power hog, and things that light up or charge barely sip.'),
  math('l2-dryer', 'A hair dryer on high uses 1,800 watts.', 'How many amps?',
    [['18', '18 amps'], ['10', '10 amps'], ['15', '15 amps'], ['150', '150 amps']],
    '15', '1,800 ÷ 120 = 15 amps: a whole circuit for one hair dryer.'),
  passFail('l2-curling', ['💨', '➕', '🔥'], 'A 1,800-watt hair dryer and a 1,000-watt curling iron on one 15-amp circuit', 'fail',
    '2,800 watts ÷ 120 = about 23 amps, way over 15, so the breaker trips.'),
  math('l2-circuit', 'Most bedroom outlets are on a 15-amp circuit, at 120 volts.', 'How many watts can that circuit handle?',
    [['1500', '1,500 watts'], ['1800', '1,800 watts'], ['2400', '2,400 watts'], ['120', '120 watts']],
    '1800', '15 × 120 = 1,800 watts, the most a regular bedroom circuit can handle.'),
  inspect('l2-room', 'Mrs. Lopez’s living room', 'Two things in here could explain the lost power. Tap anything that looks off.', LivingRoom, livingRoomHotspots,
    'Found them! Mrs. Lopez’s living room is safe again.'),
  onTheJob('l2-job', 'Mrs. Lopez wants to run a 1,500-watt space heater and a 1,200-watt microwave on the same 15-amp kitchen circuit.', 'Will it work?',
    [['outlets', 'Yes, if they use two different outlets'], ['low', 'Yes, if the heater is on low'], ['no', 'No, together they need 22.5 amps'], ['short', 'Only for a few minutes at a time']],
    'no', '2,700 watts ÷ 120 = 22.5 amps, and separate outlets on one circuit don’t help, so the breaker trips.'),
]

// ---------- Lesson 3: Circuits and breakers ----------
export const lesson3 = [
  math('l3-warmup', 'A blender uses 600 watts.', 'How many amps on 120 volts?',
    [['50', '50 amps'], ['5', '5 amps'], ['6', '6 amps'], ['720', '720 amps']],
    '5', '600 ÷ 120 = 5 amps, same trick as the microwave.'),
  guess('l3-protects', '', 'Every circuit in a house starts at a breaker in the panel. When too much power flows, the breaker clicks off.', 'What is the breaker really protecting?',
    [['device', 'Whatever’s plugged in'], ['outlet', 'The outlet itself'], ['wire', 'The wires inside the walls'], ['panel', 'The panel']],
    'wire', 'Breakers protect the wires in your walls, shutting off before they get hot enough to start a fire.'),
  passFail('l3-overload', ['🔥', '➕', '📦'], 'A 1,500-watt heater and a 1,200-watt microwave on one 15-amp circuit', 'fail',
    '22.5 amps on a 15-amp circuit is an overload, so the breaker will trip.'),
  sortIt('l3-sort', 'Overload means too much plugged in. A short means a hot wire is touching something it shouldn’t.', 'Overload or short?',
    [['overload', 'Overload'], ['short', 'Short']],
    [['two', '🔥', 'Heater + microwave on one circuit', 'overload'], ['chewed', '🐭', 'A chewed wire with bare copper touching', 'short'], ['strip', '🔌', 'Six things on one power strip', 'overload'], ['loose', '📦', 'A loose hot wire touching a metal box', 'short']],
    'Overloads trip after a while as things heat up; shorts trip instantly, sometimes with a spark.'),
  passFail('l3-bigger', ['🔁', '⚡', '⬆️'], 'The breaker keeps tripping, so the owner puts in a bigger one (20 amps on wire made for 15)', 'fail',
    'The wire sets the breaker size, so a bigger breaker just lets the wire overheat inside the wall.'),
  tapIt('l3-tripped', 'The Nguyens’ kitchen lights just went out. A tripped breaker doesn’t flip all the way: it gets stuck in the middle.', 'Tap the breaker that tripped.', TrippedBreaker,
    [['b1', 'Bedroom'], ['b2', 'Bath'], ['b3', 'Living room'], ['b4', 'Kitchen'], ['b5', 'Garage'], ['b6', 'Laundry']],
    'b4', 'Pro tip: push a tripped breaker all the way off first, then back on, or it won’t reset.'),
  inspect('l3-room', 'The Nguyens’ laundry room', 'The panel is in here. Find 2 problems before you leave.', LaundryRoom, laundryHotspots,
    'Laundry room fixed. Nice work!'),
  onTheJob('l3-job', 'Back to the Nguyens: every morning at 7, a breaker trips. That’s when the coffee maker and the toaster are both running.', 'What’s going on?',
    [['short', 'A short in the coffee maker'], ['old', 'The breaker is wearing out'], ['overload', 'Too much on one circuit at once'], ['surge', 'A morning power surge']],
    'overload', 'It only trips when both run, so it’s an overload: move one of them to another circuit.'),
]

// ---------- Lesson 4: Know your wires ----------
export const lesson4 = [
  guess('l4-warmup', '', 'You flip a breaker back on. It trips again instantly, with nothing plugged in.', 'What’s most likely wrong?',
    [['overload', 'An overload'], ['weak', 'A worn-out breaker'], ['short', 'A short somewhere on the circuit'], ['surge', 'A power surge']],
    'short', 'An instant trip with nothing plugged in is a short, so find it instead of resetting again.'),
  wire('l4-hot', 'Open a box and you’ll see wires in different colors. Each color has a job.', 'Which wire is “hot”: the one carrying power that can shock you?',
    ['white', 'green', 'black', 'bare'], 'black',
    'Black is hot: it carries power from the breaker, so treat it as live.'),
  wire('l4-ground', '', 'Which wire is the ground: the emergency path if something goes wrong?',
    ['black', 'white', 'green', 'red'], 'green',
    'Green (or bare copper) is the ground, the emergency exit if something goes wrong.'),
  guess('l4-switch', '', 'You turned the light switch off. The light is dark.', 'Is the black wire in that light’s box safe to touch?',
    [['yes', 'Yes, the switch is off'], ['test', 'Not until you test it'], ['white', 'Yes, only the white wire stays live'], ['wait', 'Yes, after waiting a minute']],
    'test', 'Test before you touch: switches get wired wrong, and boxes can carry power on to other rooms.'),
  // REVIEW: re-marking a white conductor as hot (e.g. switch loops in cable).
  passFail('l4-tape', ['⚪', '➕', '⬛'], 'A white wire wrapped in black tape, used as a hot wire to a switch', 'pass',
    'Tricky one! A white wire marked with black tape can be used as a hot wire to a switch.'),
  wire('l4-neutral', 'Power goes out to the light on one wire and comes back on another.', 'Which wire carries the power back: the neutral?',
    ['green', 'white', 'black', 'red'], 'white',
    'White is the neutral: power goes out on black and comes back on white.'),
  inspect('l4-room', 'Mr. Bell’s basement', 'Before the new lights go in, check the wiring overhead. 2 things need fixing.', Basement, basementHotspots,
    'Ceiling’s safe. Mr. Bell can get his new lights!'),
  onTheJob('l4-job', 'You’re replacing one of Mr. Bell’s outlets. You flipped the breaker off and took the cover off.', 'What do you do first?',
    [['pull', 'Pull the outlet out to look'], ['label', 'Double-check the panel label'], ['test', 'Test the wires with a tester'], ['work', 'Start working, the breaker is off']],
    'test', 'Test before you touch: panel labels are wrong more often than you’d think.'),
]

// ---------- Lesson 5: Outlets up close ----------
const SCREWS = [['brass', 'Brass screw'], ['silver', 'Silver screw'], ['green', 'Green screw']]
export const lesson5 = [
  wire('l5-warmup', '', 'Which wire is hot: the one that can shock you?', ['white', 'green', 'bare', 'black'], 'black',
    'Black is hot, and now you’ll see exactly where it connects.'),
  tapIt('l5-brass', 'This is the back of an outlet. Each wire gets its own screw, and the hot wire goes on the gold-colored ones.', 'Where does the black (hot) wire go?', OutletScrews,
    SCREWS, 'brass', 'Hot goes on brass. Pros remember it as “black to brass.”'),
  tapIt('l5-silver', '', 'Where does the white (neutral) wire go?', OutletScrews,
    SCREWS, 'silver', 'White goes on silver: black to brass, white to silver.'),
  tapIt('l5-green', '', 'Where does the ground wire go?', OutletScrews,
    SCREWS, 'green', 'Ground goes on the green screw. Green to green!'),
  guess('l5-slots', '', 'Look at the front of an outlet. The two slots aren’t the same size.', 'Why is one slot taller?',
    [['240', 'The tall one is for higher voltage'], ['ground', 'The tall one is the ground'], ['oneway', 'So plugs only fit one way'], ['old', 'Older plugs had bigger prongs']],
    'oneway', 'The tall slot is neutral, so plugs go in one way and a lamp’s switch always cuts the hot wire.'),
  // REVIEW: tamper-resistant receptacles in new dwelling units.
  passFail('l5-shutters', ['🏠', '🔌', '👶'], 'A brand-new home with outlets that have no child-safety shutters inside', 'fail',
    'New homes need tamper-resistant outlets, with shutters that stop a kid from pushing a key into one slot.'),
  guess('l5-tester', '', 'You plug in a little tester with three lights. It says “hot/neutral reversed.”', 'What does that mean?',
    [['dead', 'The outlet has no power'], ['ground', 'The ground wire is missing'], ['swapped', 'Black and white are on the wrong screws'], ['gfci', 'It needs a GFCI']],
    'swapped', 'Someone swapped the screws. You know the fix: black to brass, white to silver.'),
  inspect('l5-room', 'Priya’s daughter’s room', 'While you’re here, Priya asks you to check her daughter’s room. Find 2 problems.', KidsRoom, kidsRoomHotspots,
    'All fixed. Priya’s daughter is safe!'),
  onTheJob('l5-job', 'Back to Priya’s lamp: it shocked her while it was switched off.', 'What’s most likely wrong with the outlet?',
    [['bulb', 'The bulb is loose'], ['ground', 'The lamp has no ground wire'], ['gfci', 'The outlet isn’t a GFCI'], ['swapped', 'Hot and neutral are swapped']],
    'swapped', 'With the wires swapped, the lamp’s switch cuts the wrong wire, so the socket stays live even when it’s off.'),
]
