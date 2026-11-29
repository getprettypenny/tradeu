import { electricalBasicsLesson } from './electricalBasics'
import { guess, math, passFail, sortIt, tapIt, wire } from './games'
import TrippedBreaker from '../components/pictures/TrippedBreaker'
import OutletScrews from '../components/pictures/OutletScrews'

// Level 1, Lessons 1-5, in the all-play format (docs/lesson-outlines.md).
// Every step is a game and the explanation does the teaching. Lines
// marked REVIEW are code rules a licensed electrician should confirm.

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
    'A cord under a rug gets stepped on and can’t cool off. The wires inside wear down and heat up where nobody can see them. That’s how a lot of house fires start.'),
  room('garage'),
  guess('l1-job', 'On the Job', 'The homeowner asks: “If something fails inspection, what happens?”', 'What do you tell them?',
    [['fix', 'It has to be fixed, then checked again'], ['fine', 'They pay a fine and keep it'], ['advice', 'Nothing, inspections are just advice'], ['power', 'The power company shuts off the house']],
    'fix', 'Anything that fails has to be fixed, then the inspector looks again. That’s why good electricians check their own work first, like you just did.'),
]

// ---------- Lesson 2: Volts, amps and watts ----------
export const lesson2 = [
  guess('l2-amps', 'Volts, Amps & Watts', 'Electricity works a lot like water in a garden hose. Volts are how hard the water pushes.', 'So what would amps be?',
    [['flow', 'How much water is flowing'], ['push', 'How hard it pushes'], ['size', 'How wide the hose is'], ['far', 'How far it sprays']],
    'flow', 'Amps are how much electricity is flowing, like how much water comes out of the hose. Volts push, amps flow.'),
  guess('l2-watts', 'Volts, Amps & Watts', 'Watts are the total power something uses: the push and the flow together.', 'How do you get watts?',
    [['times', 'Volts × amps'], ['plus', 'Volts + amps'], ['minus', 'Volts − amps'], ['divide', 'Volts ÷ amps']],
    'times', 'You multiply them. Something on 120 volts that pulls 2 amps uses 240 watts. You’ll use this one a lot.'),
  math('l2-microwave', 'A microwave says 1,200 watts on the back. Outlets in US homes are 120 volts.', 'How many amps does it pull?',
    [['1', '1 amp'], ['10', '10 amps'], ['120', '120 amps'], ['1200', '1,200 amps']],
    '10', 'Flip the formula around: amps = watts ÷ volts. 1,200 ÷ 120 = 10 amps. That’s a big chunk of one circuit.'),
  math('l2-phone', 'A phone charger uses about 12 watts.', 'How many amps is that on a 120-volt outlet?',
    [['0.1', '0.1 amps'], ['1', '1 amp'], ['12', '12 amps'], ['120', '120 amps']],
    '0.1', '12 ÷ 120 = 0.1 amps. Tiny. That’s why you can charge phones all day and never trip anything.'),
  math('l2-dryer', 'A hair dryer on high uses 1,800 watts.', 'How many amps?',
    [['1.8', '1.8 amps'], ['15', '15 amps'], ['18', '18 amps'], ['180', '180 amps']],
    '15', '1,800 ÷ 120 = 15 amps. One hair dryer can use up a whole 15-amp circuit by itself.'),
  sortIt('l2-sort', 'Some things use way more power than others.', 'Lots of power, or very little?',
    [['big', 'Lots of power'], ['small', 'Very little']],
    [['heater', '🔥', 'Space heater', 'big'], ['charger', '📱', 'Phone charger', 'small'], ['toaster', '🍞', 'Toaster', 'big'], ['led', '💡', 'LED bulb', 'small'], ['hairdryer', '💨', 'Hair dryer', 'big'], ['clock', '⏰', 'Alarm clock', 'small']],
    'Anything that makes heat (heaters, toasters, hair dryers) uses a lot of power. Things that just light up or charge use very little.'),
  math('l2-circuit', 'Most bedroom outlets are on a 15-amp circuit, at 120 volts.', 'How many watts can that circuit handle?',
    [['135', '135 watts'], ['800', '800 watts'], ['1800', '1,800 watts'], ['15000', '15,000 watts']],
    '1800', '15 amps × 120 volts = 1,800 watts. Go over that and the breaker shuts the circuit off.'),
  guess('l2-job', 'On the Job', 'A customer wants to plug a 1,500-watt space heater and a 1,200-watt microwave into the same 15-amp kitchen circuit.', 'Will it work?',
    [['no', 'No, together they need 22.5 amps'], ['yes', 'Yes, outlets can take anything'], ['new', 'Only if the outlet is new'], ['micro', 'Yes, microwaves don’t count']],
    'no', '1,500 + 1,200 = 2,700 watts. Divide by 120 and you get 22.5 amps, way over 15. The breaker will shut it off. Next lesson: why that’s a good thing.'),
]

// ---------- Lesson 3: Circuits and breakers ----------
export const lesson3 = [
  math('l3-warmup', 'Warm-up: a blender uses 600 watts.', 'How many amps on 120 volts?',
    [['5', '5 amps'], ['6', '6 amps'], ['50', '50 amps'], ['720', '720 amps']],
    '5', '600 ÷ 120 = 5 amps. Watts ÷ volts, same as last lesson.'),
  guess('l3-protects', 'Breakers', 'Every circuit in a house starts at a breaker in the panel. When too much power flows, the breaker clicks off.', 'What is the breaker really protecting?',
    [['wire', 'The wires inside the walls'], ['device', 'Whatever you plugged in'], ['bill', 'Your electric bill'], ['company', 'The power company']],
    'wire', 'Too much power makes wires hot. The breaker shuts off before the wires in your walls get hot enough to start a fire. Your toaster is on its own.'),
  passFail('l3-overload', ['🔥', '➕', '📦'], 'A 1,500-watt heater and a 1,200-watt microwave on one 15-amp circuit', 'fail',
    'That’s 22.5 amps on a circuit built for 15. The wires would overheat, so the breaker trips. Too much on one circuit is called an overload.'),
  sortIt('l3-sort', 'Overload means too much plugged in. A short means a hot wire is touching something it shouldn’t.', 'Overload or short?',
    [['overload', 'Overload'], ['short', 'Short']],
    [['two', '🔥', 'Heater + microwave on one circuit', 'overload'], ['chewed', '🐭', 'A chewed wire with bare copper touching', 'short'], ['strip', '🔌', 'Six things on one power strip', 'overload'], ['loose', '📦', 'A loose hot wire touching a metal box', 'short']],
    'An overload trips after things heat up for a bit. A short trips instantly, sometimes with a spark or a bang, because power is taking a shortcut.'),
  passFail('l3-bigger', ['🔁', '⚡', '⬆️'], 'The breaker keeps tripping, so the owner puts in a bigger one (20 amps on wire made for 15)', 'fail',
    'The wire decides the breaker size. A bigger breaker just lets the wire get dangerously hot inside the wall without ever shutting off.'),
  tapIt('l3-tripped', 'The kitchen lights just went out. A tripped breaker doesn’t flip all the way: it gets stuck in the middle.', 'Tap the breaker that tripped.', TrippedBreaker,
    [['b1', 'Bedroom'], ['b2', 'Bath'], ['b3', 'Living room'], ['b4', 'Kitchen'], ['b5', 'Garage'], ['b6', 'Laundry']],
    'b4', 'The kitchen breaker is stuck in the middle. To reset it, push it all the way off, then back on.'),
  guess('l3-job', 'On the Job', 'Every morning at 7, a breaker trips. That’s when the coffee maker and the toaster are both running.', 'What’s going on?',
    [['overload', 'An overload: too much on one circuit'], ['short', 'A short in the coffee maker'], ['old', 'The breaker is worn out'], ['surge', 'A power surge from the street']],
    'overload', 'It only trips when both are running, and not instantly. That’s an overload. The fix is easy: plug one of them into a different circuit.'),
]

// ---------- Lesson 4: Know your wires ----------
export const lesson4 = [
  guess('l4-warmup', 'Warm-up', 'You flip a breaker back on. It trips again instantly, with nothing plugged in.', 'What’s most likely wrong?',
    [['short', 'A short: a hot wire is touching something'], ['overload', 'An overload'], ['weak', 'A weak breaker'], ['normal', 'Nothing, that’s normal']],
    'short', 'Tripping instantly with nothing plugged in means a short. Don’t keep resetting it: something is touching that shouldn’t be.'),
  wire('l4-hot', 'Open a box and you’ll see wires in different colors. Each color has a job.', 'Which wire is “hot”: the one carrying power that can shock you?',
    ['white', 'green', 'black', 'bare'], 'black',
    'Black is the hot wire. It brings the power from the breaker. Treat it as live until you’ve tested it.'),
  wire('l4-ground', 'Same box. One wire is the emergency path if something goes wrong.', 'Which wire is the ground?',
    ['black', 'white', 'green', 'red'], 'green',
    'Green, or bare copper with no covering, is the ground. It gives stray electricity a safe way out, so the breaker trips instead of someone getting shocked.'),
  guess('l4-switch', 'Wire Safety', 'You turned the light switch off. The light is dark.', 'Is the black wire in that light’s box safe to touch?',
    [['test', 'Not until you test it'], ['yes', 'Yes, the switch is off'], ['rain', 'Only when it isn’t raining'], ['never', 'Yes, black is never live']],
    'test', 'Switches get wired wrong, and some boxes have power passing through to other rooms. Only a tester tells you for sure. Electricians call it “test before you touch.”'),
  // REVIEW: re-marking a white conductor as hot (e.g. switch loops in cable).
  passFail('l4-tape', ['⚪', '➕', '⬛'], 'A white wire wrapped in black tape, used as a hot wire to a switch', 'pass',
    'This one passes. In some spots, like the wire running to a switch, a white wire can carry power if it’s marked with black tape. The tape warns the next person: this one is hot.'),
  wire('l4-neutral', 'Power goes out to the light on one wire and comes back on another.', 'Which wire carries the power back: the neutral?',
    ['green', 'white', 'black', 'red'], 'white',
    'White is the neutral. Power goes out on the black and comes back on the white. When the light is on, the white wire is carrying power too.'),
  guess('l4-job', 'On the Job', 'You’re replacing an outlet. You flipped the breaker off and took the cover off.', 'What do you do first?',
    [['test', 'Test the black wire with a tester'], ['pull', 'Pull the wires out by hand'], ['touch', 'Touch the white wire to check'], ['nothing', 'Nothing, the breaker is off']],
    'test', 'Panel labels are often wrong. Test the hot wire first. If the tester stays quiet, you’re safe to work.'),
]

// ---------- Lesson 5: Outlets up close ----------
const SCREWS = [['brass', 'Brass screw'], ['silver', 'Silver screw'], ['green', 'Green screw']]
export const lesson5 = [
  wire('l5-warmup', 'Warm-up from last lesson.', 'Which wire is hot?', ['white', 'black', 'green', 'bare'], 'black',
    'Black is hot. It carries the power.'),
  tapIt('l5-brass', 'This is the back of an outlet. Each wire gets its own screw, and the hot wire goes on the gold-colored ones.', 'Where does the black (hot) wire go?', OutletScrews,
    SCREWS, 'brass', 'Hot goes on the brass screws. Electricians remember it as “black to brass.”'),
  tapIt('l5-silver', 'Next, the white wire.', 'Where does the white (neutral) wire go?', OutletScrews,
    SCREWS, 'silver', 'White goes on silver. Black to brass, white to silver. Mix them up and the outlet still works, but it’s wired backwards.'),
  tapIt('l5-green', 'Last one: the bare copper wire.', 'Where does the ground wire go?', OutletScrews,
    SCREWS, 'green', 'The ground goes on the green screw. It connects the outlet to the house’s emergency path.'),
  guess('l5-slots', 'Outlets', 'Look at the front of an outlet. The two slots aren’t the same size.', 'Why is one slot taller?',
    [['oneway', 'So plugs only fit one way'], ['looks', 'Just for looks'], ['240', 'The tall one is for 240 volts'], ['big', 'For bigger plugs only']],
    'oneway', 'The taller slot is the neutral. Plugs that only fit one way make sure a lamp’s switch cuts the hot wire, so “off” really means off.'),
  // REVIEW: tamper-resistant receptacles in new dwelling units.
  passFail('l5-shutters', ['🏠', '🔌', '👶'], 'A brand-new home with outlets that have no child-safety shutters inside', 'fail',
    'New homes need tamper-resistant outlets. Little shutters inside only open when both prongs push in together, so a kid can’t push a key into one slot.'),
  guess('l5-tester', 'Testing', 'You plug in a little tester with three lights. It says “hot/neutral reversed.”', 'What does that mean?',
    [['swapped', 'The black and white wires are on the wrong screws'], ['dead', 'The outlet is dead'], ['replace', 'The outlet needs replacing'], ['fine', 'Everything is fine']],
    'swapped', 'Someone put black on silver and white on brass. Swap them back: black to brass, white to silver.'),
  guess('l5-job', 'On the Job', 'A customer says their lamp shocked them while it was switched off.', 'What’s most likely wrong with the outlet?',
    [['swapped', 'The hot and neutral are swapped'], ['bulb', 'The bulb is too bright'], ['old', 'The outlet is too old'], ['ground', 'The lamp needs a ground wire']],
    'swapped', 'With the wires swapped, the lamp’s switch cuts the wrong wire. The lamp goes dark, but power still sits in the socket. Swap the wires back to fix it.'),
]
