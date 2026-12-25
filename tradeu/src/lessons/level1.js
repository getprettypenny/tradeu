import { electricalBasicsLesson } from './electricalBasics'
import { guess, math, onTheJob, passFail, sortIt, tapIt, wire } from './games'
import TrippedBreaker from '../components/pictures/TrippedBreaker'
import OutletScrews from '../components/pictures/OutletScrews'
import LivingRoom, { hotspots as livingRoomHotspots } from '../components/scenes/LivingRoom'
import LaundryRoom, { hotspots as laundryHotspots } from '../components/scenes/LaundryRoom'
import Basement, { hotspots as basementHotspots } from '../components/scenes/Basement'
import KidsRoom, { hotspots as kidsRoomHotspots } from '../components/scenes/KidsRoom'
import Hallway, { hotspots as hallwayHotspots } from '../components/scenes/Hallway'
import Patio, { hotspots as patioHotspots } from '../components/scenes/Patio'
import Workshop, { hotspots as workshopHotspots } from '../components/scenes/Workshop'
import KitchenRemodel, { hotspots as kitchenRemodelHotspots } from '../components/scenes/KitchenRemodel'
import GfciFace from '../components/pictures/GfciFace'
import HouseOutside from '../components/pictures/HouseOutside'
import WireSizes from '../components/pictures/WireSizes'

// Level 1, Lessons 1-10, in the all-play format (docs/lesson-outlines.md).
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
  6: 'The Okafors want to turn their hallway light on from both ends. Switch time!',
  7: 'The Garcias want outlets on their new patio. Meet the outlet that saves lives: GFCI.',
  8: 'The Kims just hung a ceiling fan. Today: AFCI, the breaker that stops fires in the walls.',
  9: 'Mr. Hassan’s washer gives him a little tingle. Let’s find out why.',
  10: 'The Patels are remodeling their kitchen. Pick the right wire, or it overheats!',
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
  passFail('l2-hairdryer-tv', ['💨', '➕', '📺'], 'A 1,000-watt hair dryer and a 200-watt TV on one 15-amp bedroom circuit', 'pass',
    '1,200 watts ÷ 120 = 10 amps. That’s under 15, so the breaker stays on.'),
  math('l2-circuit', 'Most bedroom outlets are on a 15-amp circuit, at 120 volts.', 'How many watts can that circuit handle?',
    [['1500', '1,500 watts'], ['1800', '1,800 watts'], ['2400', '2,400 watts'], ['120', '120 watts']],
    '1800', '15 × 120 = 1,800 watts, the most a regular bedroom circuit can handle.'),
  inspect('l2-room', 'Mrs. Lopez’s living room', 'Two things in here could explain the lost power. Tap anything that looks off.', LivingRoom, livingRoomHotspots,
    'Found them! Mrs. Lopez’s living room is safe again.'),
  onTheJob('l2-job', 'Mrs. Lopez wants to run a 1,500-watt space heater and a 1,200-watt microwave on the same 20-amp kitchen circuit.', 'Will it work?',
    [['outlets', 'Yes, if they use two different outlets'], ['low', 'Yes, if the heater is on low'], ['no', 'No, together they need 22.5 amps'], ['short', 'Only for a few minutes at a time']],
    'no', '2,700 watts ÷ 120 = 22.5 amps, more than 20, and separate outlets on one circuit don’t help, so the breaker trips.'),
]

// ---------- Lesson 3: Circuits and breakers ----------
export const lesson3 = [
  math('l3-warmup', 'A blender uses 600 watts.', 'How many amps on 120 volts?',
    [['50', '50 amps'], ['5', '5 amps'], ['6', '6 amps'], ['720', '720 amps']],
    '5', 'Watts ÷ volts = amps, so 600 ÷ 120 = 5.'),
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
  wire('l4-hot', 'Open a box and you’ll see wires in different colors. The “hot” wire carries the power and can shock you.', 'Which wire is hot?',
    ['white', 'green', 'black', 'bare'], 'black',
    'Black is hot: it carries power from the breaker, so treat it as live.'),
  wire('l4-ground', 'The ground wire is the emergency path if something goes wrong.', 'Which wire is the ground?',
    ['black', 'white', 'green', 'red'], 'green',
    'Green is the ground. Sometimes it’s bare copper instead, with no coating at all.'),
  guess('l4-switch', '', 'You turned the light switch off. The light is dark.', 'Is the black wire in that light’s box safe to touch?',
    [['yes', 'Yes, the switch is off'], ['test', 'Not until you test it'], ['white', 'Yes, only the white wire stays live'], ['wait', 'Yes, after waiting a minute']],
    'test', 'Test before you touch: switches get wired wrong, and boxes can carry power on to other rooms.'),
  // REVIEW: re-marking a white conductor as hot (e.g. switch loops in cable).
  passFail('l4-tape', ['⚪', '➕', '⬛'], 'A white wire wrapped in black tape, used as a hot wire to a switch', 'pass',
    'Tricky one! A white wire marked with black tape can be used as a hot wire to a switch.'),
  wire('l4-neutral', 'Power goes out to the light on the hot wire and comes back on the neutral.', 'Which wire is the neutral?',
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
  wire('l5-warmup', 'The hot wire carries the power and can shock you.', 'Which wire is hot?', ['white', 'green', 'bare', 'black'], 'black',
    'Black is hot. Next, find the screw it connects to.'),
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

// ---------- Lesson 6: Switches ----------
export const lesson6 = [
  wire('l6-review', 'Power goes out on the hot wire and comes back on the neutral.', 'Which wire is the neutral?', ['black', 'green', 'white', 'red'], 'white',
    'White is the neutral. Black brings the power in, and white carries it back.'),
  guess('l6-which', '', 'A switch turns a light off by breaking one of its wires.', 'Which wire should it break?',
    [['neutral', 'The neutral (white)'], ['hot', 'The hot (black)'], ['ground', 'The ground (green)'], ['both', 'Hot and neutral together']],
    'hot', 'Switch the hot, so “off” means no power reaches the light at all.'),
  passFail('l6-neutral', ['💡', '⚪', '✂️'], 'A light switch wired to break the white (neutral) wire', 'fail',
    'The light goes off, but its socket stays live, so someone changing the bulb could get shocked.'),
  guess('l6-3way', '', 'The Okafors want to turn their hallway light on and off from both ends of the hall.', 'What kind of switches do they need?',
    [['two', 'Two regular switches'], ['dimmers', 'Two dimmers'], ['3way', 'Two 3-way switches'], ['double', 'One double switch']],
    '3way', 'Two 3-way switches, linked by two extra wires called travelers, control one light from two places.'),
  sortIt('l6-sort', '', 'Just 3-ways, or does it need a 4-way too?',
    [['3', 'Just 3-ways'], ['4', 'Needs a 4-way']],
    [['two', '↔️', 'A light switched from 2 places', '3'], ['three', '🔀', 'A light switched from 3 places', '4'], ['stairs', '🪜', 'Stairs: top and bottom', '3'], ['doors', '🚪', 'A big room with 4 doors', '4']],
    'Two spots: two 3-ways. Three or more: 3-ways on the ends and 4-ways in between.'),
  // REVIEW: stairway lighting switched at each floor level.
  passFail('l6-stairs', ['🪜', '💡', '↕️'], 'Stairs between two floors with a light switch at the top and the bottom', 'pass',
    'You can turn the light on before you take the first step, whichever way you’re going.'),
  guess('l6-dimmer', '', 'A dimmer is a switch with a slider.', 'What does it do?',
    [['less', 'Sends less power to the light'], ['night', 'Turns the light off at night'], ['color', 'Changes the bulb’s color'], ['surge', 'Protects the light from surges']],
    'less', 'A dimmer turns the power down, so the light glows softer.'),
  inspect('l6-room', 'The Okafors’ hallway', 'Check the hallway and stairs before the new switches go in. 2 things need fixing.', Hallway, hallwayHotspots,
    'Hallway’s safe. The Okafors can switch on from anywhere!'),
  onTheJob('l6-job', 'Mr. Okafor wants a third switch in the middle of the hallway too.', 'What do you put there?',
    [['3way', 'Another 3-way switch'], ['4way', 'A 4-way, between the two 3-ways'], ['regular', 'A regular switch'], ['cant', 'It can’t be done']],
    '4way', 'A 4-way goes in the middle, and you can add as many 4-ways as you need.'),
]

// ---------- Lesson 7: GFCI ----------
export const lesson7 = [
  guess('l7-review', '', 'A light is switched from three places.', 'What goes in the middle?',
    [['3way', 'A 3-way switch'], ['dimmer', 'A dimmer'], ['regular', 'A regular switch'], ['4way', 'A 4-way switch']],
    '4way', '3-ways on the ends, a 4-way in the middle.'),
  guess('l7-how', '', 'A GFCI outlet compares the power going out on the hot wire with the power coming back on the neutral.', 'What does it do if some goes missing?',
    [['beep', 'Beeps a warning'], ['less', 'Sends less power'], ['off', 'Shuts off the power instantly'], ['nothing', 'Nothing, a little loss is normal']],
    'off', 'Missing power is leaking somewhere, maybe through a person, so the GFCI cuts it in a split second.'),
  // REVIEW: GFCI locations (bathrooms, kitchen counters, garages, outdoors; not general bedroom/hallway).
  sortIt('l7-sort', '', 'Needs GFCI, or not?',
    [['yes', 'Needs GFCI'], ['no', 'Not needed']],
    [['bath', '🛁', 'Bathroom', 'yes'], ['bed', '🛏️', 'Bedroom', 'no'], ['garage', '🚗', 'Garage', 'yes'], ['outside', '🌧️', 'Outdoors', 'yes'], ['hall', '🚪', 'Hallway', 'no'], ['counter', '🍳', 'Kitchen counter', 'yes']],
    'Anywhere near water or wet ground gets GFCI: bathrooms, kitchens, garages and outdoors.'),
  tapIt('l7-test', 'GFCIs should be tested once a month.', 'Tap the button you press to test it.', GfciFace,
    [['test', 'Test button'], ['reset', 'Reset button'], ['top', 'Top plug'], ['bottom', 'Bottom plug']],
    'test', 'Press Test and the power should cut off. Then press Reset to turn it back on.'),
  // REVIEW: outdoor receptacle: GFCI plus in-use weatherproof cover.
  passFail('l7-outdoor', ['🌧️', '🔌', '🏡'], 'A new patio outlet with GFCI and a weatherproof cover that closes over the plug', 'pass',
    'GFCI protects people from shocks, and the cover keeps the rain out even while something’s plugged in.'),
  guess('l7-dead', '', 'A bathroom outlet is dead, but its breaker looks fine.', 'What do you check first?',
    [['gfci', 'For a tripped GFCI, maybe in another room'], ['outlet', 'Whether the outlet is broken'], ['breaker', 'Whether the breaker is bad'], ['meter', 'The electric meter']],
    'gfci', 'One GFCI can protect other outlets down the line, even in another room. Find it and press Reset.'),
  inspect('l7-room', 'The Garcias’ patio', 'It’s raining, which makes this a great time to check the patio outlets. Find 2 problems.', Patio, patioHotspots,
    'Patio’s safe, rain or shine!'),
  onTheJob('l7-job', 'Mrs. Garcia says her patio GFCI trips every time it rains.', 'What’s the right fix?',
    [['remove', 'Swap it for a regular outlet'], ['bigger', 'Put in a bigger breaker'], ['seal', 'Find where water gets in and seal it'], ['ignore', 'Tell her to just keep resetting it']],
    'seal', 'The GFCI is doing its job. Fix the leak with a weatherproof cover, and never remove the GFCI.'),
]

// ---------- Lesson 8: AFCI ----------
export const lesson8 = [
  passFail('l8-review', ['🚗', '🔌', '💧'], 'A garage outlet with no GFCI', 'fail',
    'Garages get GFCI too: concrete floors, wet cars and power tools.'),
  guess('l8-nail', '', 'A picture nail went right through a wire behind the Kims’ headboard.', 'What’s the danger?',
    [['shock', 'A shock when you touch the wall'], ['sparks', 'Sparks inside the wall that start a fire'], ['bill', 'A higher electric bill'], ['flicker', 'Flickering lights']],
    'sparks', 'A damaged wire can arc: tiny sparks jumping a gap, hot enough to start a fire inside the wall.'),
  guess('l8-what', '', 'AFCI stands for arc-fault circuit interrupter.', 'What does it do?',
    [['water', 'Stops shocks near water'], ['flicker', 'Stops lights from flickering'], ['lightning', 'Protects against lightning'], ['sparks', 'Shuts off power when it senses sparking']],
    'sparks', 'An AFCI listens for the crackle of an arc and shuts off before a fire can start.'),
  // REVIEW: AFCI for bedroom and living-area circuits in new work.
  sortIt('l8-sort', '', 'GFCI or AFCI?',
    [['g', 'GFCI'], ['a', 'AFCI']],
    [['shock', '⚡', 'Stops shocks', 'g'], ['fire', '🔥', 'Stops fires', 'a'], ['bath', '🛁', 'Bathroom outlets', 'g'], ['bed', '🛏️', 'Bedroom outlets', 'a'], ['out', '🌧️', 'Outdoor outlets', 'g'], ['living', '🛋️', 'Living room outlets', 'a']],
    'GFCI stops shocks where there’s water. AFCI stops fires where people live and sleep.'),
  // REVIEW: AFCI breaker covers the whole branch circuit.
  passFail('l8-new', ['🛏️', '🆕', '⚡'], 'A new bedroom circuit on an AFCI breaker, with regular outlets', 'pass',
    'Tricky one! The AFCI breaker in the panel protects the whole circuit, so the outlets can be regular ones.'),
  passFail('l8-pinched', ['🛏️', '〰️', '💥'], 'A lamp cord pinched under a bed leg', 'fail',
    'Pinched cords are a top cause of arcs. AFCI would catch it, but moving the bed is easier.'),
  { ...electricalBasicsLesson.questions.find((q) => q.id === 'bedroom'), id: 'l8-room', jobLabel: 'The Kims’ bedroom', narrative: 'The Kims just hung their new ceiling fan. Check the room before you leave. 2 problems.', completeMessage: 'Fan’s good to go, and the Kims can sleep easy.' },
  onTheJob('l8-job', 'The Kims’ bedroom AFCI trips every time they vacuum.', 'What do you check first?',
    [['vacuum', 'The vacuum’s cord and plug'], ['breaker', 'Swap in a regular breaker'], ['bigger', 'Put in a bigger breaker'], ['gfci', 'Add a GFCI outlet']],
    'vacuum', 'Worn vacuum cords and motors can arc. The AFCI is warning them, so check the vacuum first.'),
]

// ---------- Lesson 9: Grounding ----------
export const lesson9 = [
  guess('l9-review', '', 'Quick one from last lesson.', 'What does an AFCI protect against?',
    [['shock', 'Shocks near water'], ['fire', 'Fires from sparking wires'], ['surge', 'Power surges'], ['overload', 'Too many things plugged in']],
    'fire', 'An AFCI shuts off the power when it senses a wire sparking, before that can start a fire.'),
  guess('l9-path', '', 'A loose hot wire inside Mr. Hassan’s washer touches its metal case. The washer has a ground wire.', 'What happens?',
    [['runs', 'The washer keeps running normally'], ['warm', 'The case just gets a little warm'], ['trips', 'Power rushes down the ground and the breaker trips'], ['rain', 'Nothing unless the floor is wet']],
    'trips', 'The ground is the emergency exit: power rushes down it, the breaker trips, and the case is safe to touch.'),
  passFail('l9-prong', ['🔌', '✂️', '⚠️'], 'A three-prong plug with the round ground prong snapped off', 'fail',
    'That round prong is the ground. Without it, a faulty appliance’s case can stay live while you hold it.'),
  // REVIEW: ground rod length (8 ft).
  tapIt('l9-rod', 'Outside, a copper wire runs from the meter down into the dirt.', 'Tap the ground rod.', HouseOutside,
    [['meter', 'Electric meter'], ['rod', 'Ground rod'], ['hose', 'Hose spigot'], ['ac', 'AC unit']],
    'rod', 'The ground rod is driven about 8 feet into the earth and connects the whole system to the ground.'),
  guess('l9-cheater', '', 'An old house has two-prong outlets. The owner uses a little adapter to plug in a three-prong appliance.', 'Is the appliance grounded now?',
    [['yes', 'Yes, the adapter adds a ground'], ['tight', 'Yes, if the plug fits tight'], ['small', 'Only small appliances are'], ['no', 'No, there’s no ground wire to connect to']],
    'no', 'The adapter’s little tab only grounds if the outlet box itself is grounded, and in most old two-prong houses it isn’t. It just makes the plug fit.'),
  // REVIEW: neutral-ground bonding only at the service; separate in subpanels.
  passFail('l9-bond', ['🏠', '🔗', '📦'], 'A subpanel in the garage with neutral and ground wires on the same bar', 'fail',
    'Neutral and ground join only once, at the main panel. In a subpanel they stay apart, or ground wires carry power they shouldn’t.'),
  inspect('l9-room', 'Mr. Hassan’s workshop', 'Before you check the washer, look over Mr. Hassan’s workshop. 2 grounding problems.', Workshop, workshopHotspots,
    'Workshop’s grounded and safe!'),
  onTheJob('l9-job', 'Mr. Hassan says his washer gives him a little tingle when he touches it.', 'What do you check first?',
    [['water', 'The water pressure'], ['ground', 'The washer’s ground connection'], ['spin', 'The spin speed'], ['switch', 'The light switch']],
    'ground', 'A tingle means power is on the case and the ground isn’t taking it away. Shut it off and check the ground.'),
]

// ---------- Lesson 10: Wire size ----------
export const lesson10 = [
  guess('l10-review', '', 'Quick one from last lesson.', 'What does the ground wire do?',
    [['power', 'Carries extra power'], ['exit', 'Gives power a safe path so the breaker trips'], ['quiet', 'Keeps motors quiet'], ['save', 'Saves energy']],
    'exit', 'The ground is the emergency exit: it gives power a safe way out, so the breaker trips.'),
  tapIt('l10-thick', 'Thicker wire can carry more current without heating up.', 'Tap the wire that can carry the most current.', WireSizes,
    [['14', '14-gauge wire'], ['12', '12-gauge wire'], ['10', '10-gauge wire']],
    '10', 'The thickest one wins, like a wider pipe carrying more water.'),
  guess('l10-backwards', '', 'You just picked from 14, 12 and 10-gauge wire. The 10-gauge was the thickest.', 'What does a smaller gauge number mean?',
    [['thinner', 'Thinner wire'], ['shorter', 'Shorter wire'], ['thicker', 'Thicker wire'], ['weaker', 'Wire that carries less current']],
    'thicker', 'Backwards but true: the smaller the gauge number, the thicker the wire.'),
  sortIt('l10-sort', '', 'Which wire does each circuit need?',
    [['14', '14-gauge'], ['12', '12-gauge']],
    [['bed', '🛏️', '15-amp bedroom circuit', '14'], ['kitchen', '🍳', '20-amp kitchen counter', '12'], ['lights', '💡', '15-amp lighting circuit', '14'], ['bath', '🛁', '20-amp bathroom circuit', '12']],
    '15 amps: 14-gauge. 20 amps: 12-gauge. Electricians know these by heart.'),
  // REVIEW: oversized conductor on a smaller breaker.
  passFail('l10-thicker', ['🧵', '➕', '⚡'], '12-gauge wire on a 15-amp breaker', 'pass',
    'Tricky one! Thicker wire than you need is fine. Wire that’s too thin is the danger.'),
  guess('l10-dryer', '', 'Electric dryers usually get a 30-amp circuit.', 'What size copper wire does that take?',
    [['14', '14-gauge'], ['12', '12-gauge'], ['10', '10-gauge'], ['16', '16-gauge']],
    '10', '30 amps takes 10-gauge. So: 14 for 15 amps, 12 for 20, and 10 for 30.'),
  guess('l10-label', '', 'The cable jacket says “12/2 WITH GROUND.”', 'What’s inside?',
    [['twelve', 'Twelve wires'], ['twogrounds', 'Two ground wires'], ['three', 'Two 12-gauge wires plus a ground'], ['feet', 'A 12-amp wire, 2 feet long']],
    'three', '12 is the size and 2 is how many insulated wires (black and white), plus a bare ground.'),
  inspect('l10-room', 'The Patels’ kitchen', 'The walls are open. Check the new wiring before the drywall goes up. 2 problems.', KitchenRemodel, kitchenRemodelHotspots,
    'Wiring passes! The drywall can go up.'),
  onTheJob('l10-job', 'Mr. Patel wants to save money by using leftover 14-gauge wire for the new 20-amp counter circuit.', 'What do you tell him?',
    [['short', 'Fine, if the run is short'], ['outlet', 'Fine, with 15-amp outlets'], ['no', 'No, 20 amps needs 12-gauge'], ['copper', 'Fine, copper is copper']],
    'no', 'A 20-amp circuit needs 12-gauge wire, no matter how short the run.'),
]
