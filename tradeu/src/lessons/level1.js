import { electricalBasicsLesson } from './electricalBasics'
import { guess, math, onTheJob, passFail, sortIt, tapIt, wire } from './games'
import TrippedBreaker from '../components/pictures/TrippedBreaker'
import OutletScrews from '../components/pictures/OutletScrews'

// Level 1, Lessons 1-5, in the all-play format (docs/lesson-outlines.md).
// Every step is a game and the explanation does the teaching, in the
// voice of a friendly electrician showing you the ropes: plain words,
// the why, and the trick pros use. It reads right whether the player got
// it or not (the right/wrong line above it is AnswerFeedback's job).
// Lines marked REVIEW are code rules a licensed electrician should confirm.

const room = (id) => electricalBasicsLesson.questions.find((q) => q.id === id)

// ---------- Lesson 1: Your first inspection ----------
// Where ad visitors land: straight into a room, three rooms in all.
export const lesson1 = [
  {
    ...room('bathroom'),
    jobLabel: 'Your first job: Bathroom',
    narrative: 'You just landed your first electrical job! Check your work. Start here: tap the outlet next to the sink.',
  },
  passFail('l1-sink', ['🚰', '🔌'], 'A regular outlet, 2 feet from the kitchen sink', 'fail',
    'Outlets near water need GFCI protection, the kind with Test and Reset buttons. If electricity escapes the wires, say into a puddle or into your body while you touch a wet hair dryer, it shuts off the power in a split second, before the shock can hurt you.'),
  room('kitchen'),
  passFail('l1-rug', ['🔌', '〰️', '🟫'], 'An extension cord running under a rug', 'fail',
    'Cords under rugs are a classic! The rug gets walked on all day and traps heat, so the cord wears down and gets hot where nobody can see it. Inspectors flag this every time.'),
  room('garage'),
  onTheJob('l1-job', 'The homeowner asks: “If something fails inspection, what happens?”', 'What do you tell them?',
    [['fix', 'It has to be fixed, then checked again'], ['fine', 'They pay a fine and keep it'], ['advice', 'Nothing, inspections are just advice'], ['power', 'The power company shuts off the house']],
    'fix', 'Anything that fails gets fixed, then the inspector comes back to check. That’s why good electricians inspect their own work first, which is exactly what you just did in three rooms!'),
]

// ---------- Lesson 2: Volts, amps and watts ----------
export const lesson2 = [
  guess('l2-amps', '', 'Electricity works a lot like water in a garden hose. Volts are how hard the water pushes.', 'So what would amps be?',
    [['flow', 'How much water is flowing'], ['push', 'How hard it pushes'], ['size', 'How wide the hose is'], ['far', 'How far it sprays']],
    'flow', 'Amps are how much electricity is flowing, like how much water comes out of the hose. Easy way to remember it: volts push, amps flow.'),
  guess('l2-watts', '', 'Watts are the total power something uses: the push and the flow together.', 'How do you get watts?',
    [['times', 'Volts × amps'], ['plus', 'Volts + amps'], ['minus', 'Volts − amps'], ['divide', 'Volts ÷ amps']],
    'times', 'Volts × amps = watts. This is the first formula every electrician learns, and you’ll use it all through this course. Something on 120 volts pulling 2 amps uses 240 watts.'),
  math('l2-microwave', 'A microwave says 1,200 watts on the back. Outlets in US homes are 120 volts.', 'How many amps does it pull?',
    [['1', '1 amp'], ['10', '10 amps'], ['120', '120 amps'], ['1200', '1,200 amps']],
    '10', 'Here’s the trick electricians use: amps = watts ÷ volts. So 1,200 ÷ 120 = 10 amps. Just one microwave uses most of a circuit!'),
  math('l2-phone', 'A phone charger uses about 12 watts.', 'How many amps is that on a 120-volt outlet?',
    [['0.1', '0.1 amps'], ['1', '1 amp'], ['12', '12 amps'], ['120', '120 amps']],
    '0.1', 'Same trick: 12 ÷ 120 = 0.1 amps. Tiny! That’s why you can charge phones all day and never trip a breaker.'),
  math('l2-dryer', 'A hair dryer on high uses 1,800 watts.', 'How many amps?',
    [['1.8', '1.8 amps'], ['15', '15 amps'], ['18', '18 amps'], ['180', '180 amps']],
    '15', '1,800 ÷ 120 = 15 amps. That’s a whole 15-amp circuit for one hair dryer, which is why bathrooms get their own circuits.'),
  sortIt('l2-sort', '', 'Lots of power, or very little?',
    [['big', 'Lots of power'], ['small', 'Very little']],
    [['heater', '🔥', 'Space heater', 'big'], ['charger', '📱', 'Phone charger', 'small'], ['toaster', '🍞', 'Toaster', 'big'], ['led', '💡', 'LED bulb', 'small'], ['hairdryer', '💨', 'Hair dryer', 'big'], ['clock', '⏰', 'Alarm clock', 'small']],
    'Here’s a pro shortcut: anything that makes heat (heaters, toasters, hair dryers) is a power hog. Things that just light up or charge barely sip it.'),
  math('l2-circuit', 'Most bedroom outlets are on a 15-amp circuit, at 120 volts.', 'How many watts can that circuit handle?',
    [['135', '135 watts'], ['800', '800 watts'], ['1800', '1,800 watts'], ['15000', '15,000 watts']],
    '1800', '15 × 120 = 1,800 watts. That’s the limit for a regular bedroom circuit. Go over it and the breaker shuts things off.'),
  onTheJob('l2-job', 'A customer wants to plug a 1,500-watt space heater and a 1,200-watt microwave into the same 15-amp kitchen circuit.', 'Will it work?',
    [['no', 'No, together they need 22.5 amps'], ['yes', 'Yes, outlets can take anything'], ['new', 'Only if the outlet is new'], ['micro', 'Yes, microwaves don’t count']],
    'no', 'Add them up: 1,500 + 1,200 = 2,700 watts. Then 2,700 ÷ 120 = 22.5 amps, way over 15. The breaker will shut it off, and next lesson you’ll see why that’s a good thing.'),
]

// ---------- Lesson 3: Circuits and breakers ----------
export const lesson3 = [
  math('l3-warmup', 'A blender uses 600 watts.', 'How many amps on 120 volts?',
    [['5', '5 amps'], ['6', '6 amps'], ['50', '50 amps'], ['720', '720 amps']],
    '5', 'Watts ÷ volts gives you amps: 600 ÷ 120 = 5 amps. Same trick as the microwave and the hair dryer.'),
  guess('l3-protects', '', 'Every circuit in a house starts at a breaker in the panel. When too much power flows, the breaker clicks off.', 'What is the breaker really protecting?',
    [['wire', 'The wires inside the walls'], ['device', 'Whatever you plugged in'], ['bill', 'Your electric bill'], ['company', 'The power company']],
    'wire', 'This surprises a lot of people! Too much power makes wires hot, so the breaker shuts off before the wires in your walls get hot enough to start a fire. It’s guarding the house, not your toaster.'),
  passFail('l3-overload', ['🔥', '➕', '📦'], 'A 1,500-watt heater and a 1,200-watt microwave on one 15-amp circuit', 'fail',
    'Remember the math from last lesson? That’s 22.5 amps on a circuit built for 15. Too much on one circuit is called an overload, and the breaker will trip.'),
  sortIt('l3-sort', 'Overload means too much plugged in. A short means a hot wire is touching something it shouldn’t.', 'Overload or short?',
    [['overload', 'Overload'], ['short', 'Short']],
    [['two', '🔥', 'Heater + microwave on one circuit', 'overload'], ['chewed', '🐭', 'A chewed wire with bare copper touching', 'short'], ['strip', '🔌', 'Six things on one power strip', 'overload'], ['loose', '📦', 'A loose hot wire touching a metal box', 'short']],
    'An easy way to tell them apart: an overload trips after a little while, once things heat up. A short trips instantly, sometimes with a spark, because the power found a shortcut.'),
  passFail('l3-bigger', ['🔁', '⚡', '⬆️'], 'The breaker keeps tripping, so the owner puts in a bigger one (20 amps on wire made for 15)', 'fail',
    'This is one of the most dangerous DIY fixes out there. The wire decides the breaker size. A bigger breaker lets the wire get dangerously hot inside the wall without ever shutting off.'),
  tapIt('l3-tripped', 'The kitchen lights just went out. A tripped breaker doesn’t flip all the way: it gets stuck in the middle.', 'Tap the breaker that tripped.', TrippedBreaker,
    [['b1', 'Bedroom'], ['b2', 'Bath'], ['b3', 'Living room'], ['b4', 'Kitchen'], ['b5', 'Garage'], ['b6', 'Laundry']],
    'b4', 'The kitchen one is stuck in the middle. Pro tip: to reset it, push it all the way off first, then back on. Just pushing it on won’t work.'),
  onTheJob('l3-job', 'Every morning at 7, a breaker trips. That’s when the coffee maker and the toaster are both running.', 'What’s going on?',
    [['overload', 'An overload: too much on one circuit'], ['short', 'A short in the coffee maker'], ['old', 'The breaker is worn out'], ['surge', 'A power surge from the street']],
    'overload', 'It only trips when both are running, and not right away. That’s an overload! The fix is easy: move one of them to an outlet on a different circuit.'),
]

// ---------- Lesson 4: Know your wires ----------
export const lesson4 = [
  guess('l4-warmup', '', 'You flip a breaker back on. It trips again instantly, with nothing plugged in.', 'What’s most likely wrong?',
    [['short', 'A short: a hot wire is touching something'], ['overload', 'An overload'], ['weak', 'A weak breaker'], ['normal', 'Nothing, that’s normal']],
    'short', 'Remember: instant trip, nothing plugged in? That’s a short. Don’t keep resetting it. Something is touching that shouldn’t be, and it needs to be found.'),
  wire('l4-hot', 'Open a box and you’ll see wires in different colors. Each color has a job.', 'Which wire is “hot”: the one carrying power that can shock you?',
    ['white', 'green', 'black', 'bare'], 'black',
    'Black is the hot wire. It brings the power from the breaker, so electricians treat it as live until they’ve tested it.'),
  wire('l4-ground', '', 'Which wire is the ground: the emergency path if something goes wrong?',
    ['black', 'white', 'green', 'red'], 'green',
    'Green, or bare copper, is the ground. Think of it as the emergency exit: if something goes wrong, electricity takes the ground wire instead of going through a person.'),
  guess('l4-switch', '', 'You turned the light switch off. The light is dark.', 'Is the black wire in that light’s box safe to touch?',
    [['test', 'Not until you test it'], ['yes', 'Yes, the switch is off'], ['rain', 'Only when it isn’t raining'], ['never', 'Yes, black is never live']],
    'test', 'This is the #1 rule of the trade: “test before you touch.” Switches get wired wrong, and some boxes carry power on to other rooms. Only a tester tells you for sure.'),
  // REVIEW: re-marking a white conductor as hot (e.g. switch loops in cable).
  passFail('l4-tape', ['⚪', '➕', '⬛'], 'A white wire wrapped in black tape, used as a hot wire to a switch', 'pass',
    'Tricky one! It passes. In some spots, like the wire running to a switch, a white wire can carry power if it’s marked with black tape. The tape tells the next electrician: careful, this one’s hot.'),
  wire('l4-neutral', 'Power goes out to the light on one wire and comes back on another.', 'Which wire carries the power back: the neutral?',
    ['green', 'white', 'black', 'red'], 'white',
    'White is the neutral. Power goes out on the black and comes back on the white, like a loop. Heads up: when the light is on, the white wire is carrying power too.'),
  onTheJob('l4-job', 'You’re replacing an outlet. You flipped the breaker off and took the cover off.', 'What do you do first?',
    [['test', 'Test the black wire with a tester'], ['pull', 'Pull the wires out by hand'], ['touch', 'Touch the white wire to check'], ['nothing', 'Nothing, the breaker is off']],
    'test', 'Test before you touch, every time! Panel labels are wrong more often than you’d think. If the tester stays quiet, you’re good to go.'),
]

// ---------- Lesson 5: Outlets up close ----------
const SCREWS = [['brass', 'Brass screw'], ['silver', 'Silver screw'], ['green', 'Green screw']]
export const lesson5 = [
  wire('l5-warmup', '', 'Which wire is hot: the one that can shock you?', ['white', 'black', 'green', 'bare'], 'black',
    'Black is hot. You remembered from last lesson, and now you’ll see exactly where it connects.'),
  tapIt('l5-brass', 'This is the back of an outlet. Each wire gets its own screw, and the hot wire goes on the gold-colored ones.', 'Where does the black (hot) wire go?', OutletScrews,
    SCREWS, 'brass', 'Hot goes on the brass screws. Electricians remember it with a little rhyme: “black to brass.”'),
  tapIt('l5-silver', '', 'Where does the white (neutral) wire go?', OutletScrews,
    SCREWS, 'silver', 'White goes on silver. So it’s “black to brass, white to silver.” Mix them up and the outlet still works, but it’s wired backwards, and you’ll see why that matters in a minute.'),
  tapIt('l5-green', '', 'Where does the ground wire go?', OutletScrews,
    SCREWS, 'green', 'Green goes to green! The ground connects the outlet to the house’s emergency exit for electricity.'),
  guess('l5-slots', '', 'Look at the front of an outlet. The two slots aren’t the same size.', 'Why is one slot taller?',
    [['oneway', 'So plugs only fit one way'], ['looks', 'Just for looks'], ['240', 'The tall one is for 240 volts'], ['big', 'For bigger plugs only']],
    'oneway', 'The taller slot is the neutral. Plugs that only fit one way make sure a lamp’s switch cuts the hot wire, so “off” really means off. Clever, right?'),
  // REVIEW: tamper-resistant receptacles in new dwelling units.
  passFail('l5-shutters', ['🏠', '🔌', '👶'], 'A brand-new home with outlets that have no child-safety shutters inside', 'fail',
    'New homes need tamper-resistant outlets. Little shutters inside only open when both prongs push in together, so a curious kid can’t push a key into one slot.'),
  guess('l5-tester', '', 'You plug in a little tester with three lights. It says “hot/neutral reversed.”', 'What does that mean?',
    [['swapped', 'The black and white wires are on the wrong screws'], ['dead', 'The outlet is dead'], ['replace', 'The outlet needs replacing'], ['fine', 'Everything is fine']],
    'swapped', 'Someone mixed up the screws: black on silver, white on brass. You already know the fix: black to brass, white to silver.'),
  onTheJob('l5-job', 'A customer says their lamp shocked them while it was switched off.', 'What’s most likely wrong with the outlet?',
    [['swapped', 'The hot and neutral are swapped'], ['bulb', 'The bulb is too bright'], ['old', 'The outlet is too old'], ['ground', 'The lamp needs a ground wire']],
    'swapped', 'You’re thinking like an electrician now! With the wires swapped, the lamp’s switch cuts the wrong wire. The lamp goes dark, but power still sits in the socket. Swap the wires back and it’s safe.'),
]
