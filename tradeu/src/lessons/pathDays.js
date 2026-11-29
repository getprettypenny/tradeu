import BreakerPanel from '../components/scenes/BreakerPanel'

// Days 12-30 of 30 Days of Electricity: four-question quizzes, built
// on what Days 1-11 taught. Code rules here are from the NEC (the
// National Electrical Code); states adopt different editions and local
// rules can differ, so the copy says "code generally requires" rather
// than quoting section numbers. Lines marked REVIEW are ones a licensed
// electrician should double-check before they go live.

const q = (id, jobLabel, narrative, prompt, options, correctOptionId, explanation, extra = {}) => ({
  id,
  type: 'quiz',
  jobLabel,
  narrative,
  prompt,
  options: options.map(([oid, label]) => ({ id: oid, label })),
  correctOptionId,
  explanation,
  ...extra,
})
const panel = { visual: BreakerPanel }

// Lesson 12: reading the breaker panel
const panelDay = [
  q('panel-main', 'The Panel', 'Open the panel door. The big breaker at the top is different from the rest.', 'What does the main breaker do?',
    [['all', 'Shuts off power to the whole house'], ['kitchen', 'Runs the kitchen only'], ['spare', 'It’s a spare for emergencies'], ['meter', 'Measures how much power you use']],
    'all', 'The main shuts off every circuit at once. Know where it is before you need it.', panel),
  q('panel-double', 'The Panel', 'Some breakers are twice as wide, two switches tied together.', 'What does a double-pole breaker usually feed?',
    [['240', 'A 240-volt appliance, like a dryer or range'], ['two-rooms', 'Two rooms at once'], ['backup', 'A backup for a single breaker'], ['lights', 'Extra-bright lights']],
    '240', 'Two hot legs at 120 volts each make 240 volts for big appliances.', panel),
  q('panel-directory', 'The Panel', 'The labels on the panel door say "misc," "misc," and "??".', 'Is that a problem?',
    [['yes', 'Yes. Each circuit needs a clear, specific label'], ['no', 'No, labels are optional'], ['cosmetic', 'Only for looks'], ['inspector', 'Only the inspector reads them']],
    'yes', 'Code requires every circuit to be clearly labeled, so anyone can shut off the right one fast.', panel),
  q('panel-clearance', 'Working Space', 'A homeowner built shelves right in front of the panel.', 'How much clear space does code generally require in front of a home panel?',
    [['36', 'About 3 feet deep, 30 inches wide'], ['6', 'About 6 inches'], ['12', 'About 1 foot'], ['none', 'None, as long as the door opens']],
    '36', 'Code wants a clear working space about 36 inches deep and 30 inches wide, so nobody works on a live panel squeezed against shelves.', panel),
]

// Lesson 13: outlets up close
const outletDay = [
  q('outlet-brass', 'Outlet Anatomy', 'Flip a new outlet over. One side has brass screws, the other silver.', 'Which wire goes on the brass screw?',
    [['hot', 'The hot (black) wire'], ['neutral', 'The neutral (white) wire'], ['ground', 'The ground wire'], ['any', 'Any wire, it doesn’t matter']],
    'hot', 'Brass is hot, silver is neutral, green is ground. "Black to brass" is how a lot of electricians remember it.'),
  q('outlet-slots', 'Outlet Anatomy', 'Look at the front. The two slots aren’t the same size.', 'Why is one slot taller than the other?',
    [['polarity', 'So plugs only go in one way, keeping neutral on the right side'], ['style', 'Just a design choice'], ['220', 'The tall one is for 220 volts'], ['age', 'Newer plugs are bigger']],
    'polarity', 'The taller slot is neutral. Polarized plugs keep the switched, hot side of a lamp where it belongs.'),
  q('outlet-tr', 'Outlet Anatomy', 'New outlets in homes have little shutters inside the slots.', 'What are they for?',
    [['kids', 'They block a kid from sticking something in one slot'], ['dust', 'Keeping out dust'], ['surge', 'Surge protection'], ['water', 'Waterproofing']],
    'kids', 'They’re tamper-resistant outlets. The shutters only open when both prongs push at once. Code requires them in new homes.'),
  q('outlet-reversed', 'Testing', 'Your plug-in outlet tester lights up "hot/neutral reversed."', 'What does that mean?',
    [['swapped', 'The hot and neutral wires are on the wrong screws'], ['fine', 'It’s fine, it still works'], ['no-power', 'The outlet has no power'], ['gfci', 'It needs a GFCI']],
    'swapped', 'Reversed polarity can leave a device "off" but still live inside. Swap the wires to the right screws.'),
]

// Lesson 14: switches
const switchDay = [
  q('switch-hot', 'Switches', 'A switch turns a light on and off by breaking one wire.', 'Which wire should a switch break?',
    [['hot', 'The hot wire'], ['neutral', 'The neutral wire'], ['ground', 'The ground wire'], ['either', 'Either one works the same']],
    'hot', 'Switch the hot. If you switch the neutral, the light is off but its socket is still live.'),
  q('switch-3way', 'Switches', 'A hallway light can be turned on at both ends of the hall.', 'What kind of switches does that take?',
    [['3way', 'Two 3-way switches'], ['two-single', 'Two regular switches'], ['dimmer', 'Two dimmers'], ['double', 'One double switch']],
    '3way', 'Two 3-way switches, connected by two "traveler" wires, control one light from two places.'),
  q('switch-4way', 'Switches', 'Now the homeowner wants a third switch in the middle of the hall.', 'What goes in the middle?',
    [['4way', 'A 4-way switch'], ['3way', 'Another 3-way'], ['single', 'A regular switch'], ['impossible', 'It can’t be done']],
    '4way', 'Three or more locations: 3-ways on the ends, 4-ways in between.'),
  // REVIEW: code ties this to stairs with 6+ risers between finished levels.
  q('switch-stairs', 'Switches', 'A staircase between two floors has one light.', 'Where should its switches be?',
    [['both', 'At the top and the bottom'], ['top', 'Only at the top'], ['bottom', 'Only at the bottom'], ['anywhere', 'Anywhere nearby']],
    'both', 'Code generally requires stair lights to be switchable from each floor, so nobody walks stairs in the dark.'),
]

// Lesson 15: wire size
const gaugeDay = [
  q('gauge-number', 'Wire Size', 'Wire is measured in gauge (AWG).', 'Which wire is thicker: 12-gauge or 14-gauge?',
    [['12', '12-gauge'], ['14', '14-gauge'], ['same', 'They’re the same'], ['depends', 'Depends on the color']],
    '12', 'Backwards but true: the smaller the number, the thicker the wire.'),
  q('gauge-20', 'Wire Size', 'You’re running a new 20-amp kitchen circuit in copper.', 'What’s the smallest wire you can use?',
    [['12', '12-gauge'], ['14', '14-gauge'], ['16', '16-gauge'], ['18', '18-gauge']],
    '12', '15 amps: 14-gauge. 20 amps: 12-gauge. 30 amps: 10-gauge. Electricians know these three by heart.'),
  q('gauge-30', 'Wire Size', 'A 30-amp breaker feeds the dryer.', 'What size copper wire does it need, at least?',
    [['10', '10-gauge'], ['12', '12-gauge'], ['14', '14-gauge'], ['6', '6-gauge, always']],
    '10', '30 amps calls for 10-gauge copper, at least.'),
  q('gauge-label', 'Reading Cable', 'The cable jacket says "12/2 WITH GROUND."', 'What’s inside?',
    [['three', 'Two insulated 12-gauge wires plus a bare ground'], ['two', 'Two wires only'], ['twelve', '12 wires'], ['two-grounds', 'Two grounds']],
    'three', '12/2 means two insulated 12-gauge conductors (black and white), plus a ground.'),
]

// Lesson 16: boxes and connections
const boxDay = [
  q('box-splice', 'Boxes', 'You need to join two wires in the middle of a wall.', 'Where can that splice go?',
    [['box', 'Inside an electrical box'], ['tape', 'In the wall, wrapped in tape'], ['insulation', 'Tucked in the insulation'], ['anywhere', 'Anywhere it fits']],
    'box', 'Every splice lives in a box. If it ever sparks or heats up, the box contains it.'),
  q('box-buried', 'Boxes', 'The drywaller covered a junction box with drywall to make the wall smooth.', 'Is that OK?',
    [['no', 'No. Junction boxes must stay accessible'], ['yes', 'Yes, it’s safer inside the wall'], ['paint', 'Only if it’s painted over'], ['ok-if-labeled', 'Only if someone remembers where it is']],
    'no', 'You can’t bury a junction box. Someone has to be able to get to those connections without tearing open the wall.'),
  q('box-fill', 'Boxes', 'A small box is crammed with eight wires and two wire nuts.', 'Why is that a problem?',
    [['fill', 'Overfilled boxes trap heat and damage wires'], ['fine', 'It isn’t, more is better'], ['looks', 'It just looks messy'], ['cost', 'It wastes wire']],
    'fill', 'Code limits how many wires fit in each size box. Too many wires trap heat and nick insulation.'),
  q('box-cover', 'Boxes', 'A junction box in the attic has no cover.', 'What’s needed?',
    [['cover', 'A cover plate'], ['tape', 'Electrical tape over the opening'], ['nothing', 'Nothing, it’s in the attic'], ['paint', 'Paint']],
    'cover', 'Every junction box gets a cover, even out of sight. Open boxes are one of the most common violations.'),
]

// Lesson 17: grounding
const groundDay = [
  q('ground-why', 'Grounding', 'A loose hot wire touches the metal case of a washer.', 'What does the ground wire do?',
    [['path', 'Gives the current an easy path, so the breaker trips'], ['nothing', 'Nothing until lightning strikes'], ['power', 'Carries extra power'], ['quiet', 'Keeps the motor quiet']],
    'path', 'Without a ground, that washer case could stay live until someone touches it. With one, the breaker trips right away.'),
  q('ground-bond', 'Grounding', 'In the main panel, neutral and ground wires end up on the same bar.', 'Should they be joined in a subpanel too?',
    [['no', 'No. They’re joined only once, at the main service'], ['yes', 'Yes, in every panel'], ['either', 'Either way works'], ['never', 'They should never be joined anywhere']],
    'no', 'Neutral and ground are bonded once, at the main service. In a subpanel they stay separate, or ground wires end up carrying normal current.', panel),
  q('ground-rod', 'Grounding', 'Outside, a copper wire runs from the panel down into the dirt.', 'What is it connected to?',
    [['rod', 'A ground rod driven into the earth'], ['water', 'A water line'], ['cable', 'The cable company'], ['nothing', 'Nothing, it’s decorative']],
    'rod', 'Ground rods (and other grounding electrodes) connect the system to the earth, which helps with lightning and surges.'),
  q('ground-cheater', 'Grounding', 'A three-prong plug won’t fit a two-prong outlet, so someone snapped the ground prong off.', 'Why is that dangerous?',
    [['no-path', 'If the device faults, there’s no ground path'], ['fine', 'It’s fine, the prong is optional'], ['slower', 'The device runs slower'], ['bill', 'It raises the bill']],
    'no-path', 'The third prong is the fault path. Cut it off and a fault can energize the case, with you holding it.'),
]

// Lesson 18: kitchen rules
const kitchenRulesDay = [
  q('kitchen-circuits', 'Kitchen Rules', 'The kitchen counter outlets power toasters, kettles and mixers.', 'How many 20-amp circuits does code generally require for them?',
    [['2', 'At least two'], ['1', 'One is enough'], ['0', 'None, use 15-amp'], ['5', 'One per outlet']],
    '2', 'At least two 20-amp small-appliance circuits, so a toaster and a kettle don’t trip each other.'),
  // REVIEW: the 24-inch rule along the counter wall line, as most electricians teach it.
  q('kitchen-spacing', 'Kitchen Rules', 'You’re laying out outlets along a long counter.', 'About how far apart can they be, at most?',
    [['4', 'About 4 feet'], ['10', '10 feet'], ['12', '12 feet'], ['20', '20 feet']],
    '4', 'No spot on the counter should be more than 2 feet from an outlet, so outlets go about every 4 feet. That keeps cords off the sink and stove.'),
  q('kitchen-gfci', 'Kitchen Rules', 'Counter outlets, wet hands, a sink nearby.', 'What protection do counter outlets need?',
    [['gfci', 'GFCI'], ['none', 'None'], ['surge', 'A surge strip'], ['cover', 'Just a cover plate']],
    'gfci', 'Kitchen counter outlets need GFCI. Remember Lesson 7?'),
  q('kitchen-fridge', 'Kitchen Rules', 'The fridge, the microwave and the counter outlets all share one circuit.', 'What’s the likely result?',
    [['trips', 'A breaker that trips every time two run at once'], ['fine', 'Nothing, kitchens are built for it'], ['cheaper', 'Lower bills'], ['faster', 'Faster cooking']],
    'trips', 'Big kitchen loads need their own circuits. Do the math from Lesson 2: a microwave alone is 10 amps.'),
]

// Lesson 19: bathroom rules
const bathRulesDay = [
  q('bath-circuit', 'Bathroom Rules', 'Hair dryers pull a lot of power.', 'What size circuit does code generally require for bathroom outlets?',
    [['20', '20 amps'], ['15', '15 amps'], ['10', '10 amps'], ['50', '50 amps']],
    '20', 'Bathroom outlets get a 20-amp circuit. A hair dryer can pull 12 to 15 amps by itself.'),
  q('bath-near-sink', 'Bathroom Rules', 'A bathroom has no outlet near the sink. People run cords from the hallway.', 'What does code require?',
    [['3ft', 'An outlet within about 3 feet of the sink'], ['none', 'Nothing, outlets near water are banned'], ['10ft', 'One within 10 feet'], ['hall', 'The hallway outlet counts']],
    '3ft', 'There should be an outlet within about 3 feet of each sink, GFCI-protected. That beats cords across a wet floor.'),
  q('bath-tub', 'Bathroom Rules', 'Someone wants an outlet on the wall inside the shower.', 'Allowed?',
    [['no', 'No, never inside the tub or shower space'], ['gfci', 'Yes, if it’s GFCI'], ['cover', 'Yes, with a cover'], ['high', 'Yes, if it’s up high']],
    'no', 'No outlets inside the tub or shower space, GFCI or not.'),
  // REVIEW: damp vs wet rating depends on distance from the tub/shower rim.
  q('bath-fan', 'Bathroom Rules', 'A light is going in the ceiling right above the shower.', 'What does it need to be?',
    [['wet', 'Rated for damp or wet locations'], ['bright', 'Extra bright'], ['any', 'Any fixture works'], ['led', 'LED only']],
    'wet', 'Above a shower, fixtures need a damp or wet rating, depending on how close they are to the water.'),
]

// Lesson 20: outdoors and garage
const outdoorDay = [
  q('outdoor-gfci', 'Outdoors', 'Rain, sprinklers, a muddy yard.', 'What do outdoor outlets need?',
    [['gfci', 'GFCI protection'], ['none', 'Nothing extra'], ['afci', 'AFCI only'], ['fuse', 'A fuse']],
    'gfci', 'Outdoor outlets need GFCI protection. Water plus ground plus you is the classic shock path.'),
  q('outdoor-cover', 'Outdoors', 'A pump stays plugged in outside all summer.', 'What cover does that outlet need?',
    [['bubble', 'An "in-use" cover that closes over the plug'], ['flat', 'A flat flip cover'], ['tape', 'Tape over the plug'], ['none', 'None']],
    'bubble', 'A cover that only seals when nothing is plugged in isn’t enough. The bubble-style "in-use" cover keeps rain out with the cord in.'),
  q('outdoor-count', 'Outdoors', 'A new single-family house has no outdoor outlets.', 'What does code generally require?',
    [['front-back', 'At least one in front and one in back'], ['none', 'None'], ['one', 'Just one, anywhere'], ['garage', 'The garage outlet counts']],
    'front-back', 'New houses generally need at least one outdoor outlet in front and one in back, reachable from the ground.'),
  q('garage-gfci', 'Garage', 'Garages get wet: snow on the car, a hose, a concrete floor.', 'What do garage outlets need?',
    [['gfci', 'GFCI protection'], ['none', 'Nothing'], ['twist', 'Twist-lock plugs'], ['afci-only', 'AFCI only']],
    'gfci', 'Garage outlets need GFCI. You saw this in Lesson 6.'),
]

// Lesson 21: lights and fans
const lightingDay = [
  q('fan-box', 'Lights & Fans', 'You’re swapping a light fixture for a ceiling fan.', 'What about the box in the ceiling?',
    [['rated', 'It has to be rated to hold a fan'], ['any', 'Any box works'], ['bigger', 'Any bigger box'], ['none', 'Fans don’t need a box']],
    'rated', 'A fan is heavy and it wobbles. Regular light boxes can work loose. It needs a fan-rated box.'),
  q('recessed-ic', 'Lights & Fans', 'Recessed lights are going into a ceiling packed with insulation.', 'What kind of fixture do you need?',
    [['ic', 'IC-rated (safe in contact with insulation)'], ['any', 'Any can light'], ['led', 'Any LED'], ['outdoor', 'Outdoor-rated']],
    'ic', '"IC" means insulation contact. Non-IC cans need space around them or they can overheat.'),
  // REVIEW: closet fixture rules (types allowed, clearances to storage space).
  q('closet-bulb', 'Lights & Fans', 'A clothes closet has a bare incandescent bulb right next to the shelf.', 'Problem?',
    [['yes', 'Yes, a hot bare bulb near clothes is a fire risk'], ['no', 'No, it’s just a closet'], ['led', 'Only if it’s LED'], ['color', 'Only the bulb color']],
    'yes', 'Code limits light fixtures in clothes closets. Open incandescent bulbs are out because clothes can touch them.'),
  q('dimmer-led', 'Lights & Fans', 'New LED bulbs flicker on an old dimmer.', 'What’s the likely fix?',
    [['compatible', 'Use a dimmer made for LEDs'], ['bigger', 'Use a bigger breaker'], ['ground', 'Add a ground'], ['nothing', 'Nothing, LEDs always flicker']],
    'compatible', 'Old dimmers were built for incandescent bulbs. Use an LED-compatible dimmer and dimmable bulbs.'),
]

// Lesson 22: 240-volt appliances
const twoFortyDay = [
  q('240-which', '240 Volts', 'Most outlets are 120 volts.', 'Which of these usually runs on 240 volts?',
    [['dryer', 'An electric clothes dryer'], ['tv', 'A TV'], ['lamp', 'A lamp'], ['phone', 'A phone charger']],
    'dryer', 'Dryers, ranges, water heaters, AC units and EV chargers often use 240 volts.'),
  q('240-dryer-cord', '240 Volts', 'An older house has a 3-prong dryer outlet. You’re putting in a new dryer circuit.', 'How many wires does a new dryer circuit get?',
    [['4', '4: two hots, a neutral and a ground'], ['3', '3, same as before'], ['2', '2'], ['5', '5']],
    '4', 'New dryer circuits use 4 wires, with ground and neutral kept separate. Older 3-wire setups used neutral as ground.'),
  q('240-ev', '240 Volts', 'A customer just bought an electric car.', 'What is a "Level 2" charger?',
    [['240', 'A 240-volt charger, much faster than a wall outlet'], ['120', 'A regular 120-volt outlet'], ['dc', 'A highway fast charger'], ['solar', 'A solar charger']],
    '240', 'Level 1 is a regular outlet. Level 2 runs on 240 volts, which is why EV charger installs are booming work for electricians.'),
  q('240-math', '240 Volts', 'A 9,600-watt range runs on 240 volts.', 'How many amps does it draw at full power?',
    [['40', '40 amps'], ['80', '80 amps'], ['24', '24 amps'], ['400', '400 amps']],
    '40', 'Amps = watts ÷ volts. 9,600 ÷ 240 = 40. Same formula from Lesson 2, bigger numbers.'),
]

// Lesson 23: tools of the trade
const toolsDay = [
  q('tool-ncv', 'Tools', 'A pen-shaped tester beeps near a live wire without touching it.', 'What’s its limit?',
    [['confirm', 'It’s a quick check. Confirm with a meter before you touch'], ['perfect', 'It’s always right'], ['amps', 'It measures amps'], ['none', 'It has no limits']],
    'confirm', 'Non-contact testers are great for a quick check, but they can miss. Confirm with a meter.'),
  q('tool-meter', 'Tools', 'You need to know exactly how many volts are at an outlet.', 'Which tool?',
    [['multimeter', 'A multimeter'], ['level', 'A level'], ['stud', 'A stud finder'], ['ncv', 'A non-contact tester']],
    'multimeter', 'A multimeter reads the actual voltage. It’s an electrician’s most-used meter.'),
  q('tool-plugin', 'Tools', 'A little plug-in tester with three lights.', 'What does it check?',
    [['wiring', 'Common wiring mistakes, like a missing ground or reversed hot and neutral'], ['amps', 'How many amps are in use'], ['breaker', 'The breaker size'], ['age', 'How old the outlet is']],
    'wiring', 'It’s a quick outlet check. It catches open grounds and reversed wires, but not every problem.'),
  q('tool-lockout', 'Tools', 'You shut off a breaker to work on a circuit. Someone else is in the house.', 'What stops them from flipping it back on?',
    [['lock', 'A lock and tag on the breaker'], ['note', 'Hoping they don’t'], ['tape', 'A strip of tape'], ['call', 'A phone call']],
    'lock', 'Lockout/tagout: a lock and a tag that say "don’t touch, someone’s working." Electricians do this on every job.'),
]

// Lesson 24: shock safety
const shockDay = [
  q('shock-gfci-ma', 'Shock Safety', 'GFCIs react to tiny leaks of current.', 'Roughly how much leaking current trips a GFCI?',
    [['5ma', 'About 5 milliamps (0.005 amps)'], ['5a', 'About 5 amps'], ['15a', '15 amps'], ['1a', '1 amp']],
    '5ma', 'About 5 milliamps, a tiny fraction of an amp. That’s why GFCIs save lives: they trip long before a breaker would.'),
  q('shock-water', 'Shock Safety', 'Everyone says: never touch electrical stuff with wet hands.', 'Why is wet skin more dangerous?',
    [['resistance', 'Water lowers your skin’s resistance, so more current flows'], ['magnet', 'Water is magnetic'], ['voltage', 'Water raises the voltage'], ['myth', 'It isn’t, that’s a myth']],
    'resistance', 'Dry skin resists current. Wet skin lets far more through at the same voltage.'),
  q('shock-help', 'Shock Safety', 'Someone is stuck to a live wire.', 'What do you do first?',
    [['power', 'Cut the power, or push them off with something dry and non-conductive'], ['grab', 'Grab them and pull'], ['water', 'Throw water on them'], ['wait', 'Wait for it to stop']],
    'power', 'Never grab them, or you’re part of the circuit too. Kill the power first, then call 911.'),
  q('shock-one-hand', 'Shock Safety', 'Some electricians keep one hand in their pocket near live equipment.', 'Why?',
    [['heart', 'So current can’t go hand to hand, across the heart'], ['style', 'Habit'], ['warm', 'To keep it warm'], ['tools', 'To hold tools']],
    'heart', 'Hand-to-hand current crosses the chest. The one-hand habit keeps that path closed.'),
]

// Lesson 25: troubleshooting
const troubleDay = [
  q('trouble-dead', 'Troubleshooting', 'Bathroom outlet is dead. The breaker looks fine.', 'Where do you check first?',
    [['gfci', 'For a tripped GFCI, maybe in another room'], ['replace', 'Replace the outlet'], ['panel', 'Replace the panel'], ['call', 'Call the power company']],
    'gfci', 'One GFCI can protect outlets downstream, even in another room or the garage. Find it and press Reset.'),
  q('trouble-instant', 'Troubleshooting', 'You reset a breaker and it trips instantly, with nothing plugged in.', 'Most likely?',
    [['short', 'A short circuit somewhere on that circuit'], ['overload', 'Too many things plugged in'], ['weak', 'A weak breaker, just reset it again'], ['normal', 'Normal behavior']],
    'short', 'Instant trip with no load points to a short. Don’t keep resetting it; find the fault.'),
  q('trouble-warm', 'Troubleshooting', 'An outlet cover feels warm, and the plug is loose in it.', 'What does that suggest?',
    [['loose', 'A loose connection heating up'], ['normal', 'Normal, outlets get warm'], ['eco', 'It’s energy efficient'], ['new', 'The outlet is new']],
    'loose', 'Heat at an outlet means resistance, often a loose wire or worn contacts. That’s how fires start. Replace it.'),
  q('trouble-flicker', 'Troubleshooting', 'Lights all over the house flicker when the AC kicks on.', 'What’s worth checking?',
    [['service', 'The main connections, and whether the service can handle the load'], ['bulbs', 'All the bulbs'], ['switches', 'Every switch'], ['nothing', 'Nothing, it’s normal']],
    'service', 'House-wide flicker points at the main connections or an overloaded service. Single-light flicker is usually local.'),
]

// Lesson 26: old wiring
const oldWiringDay = [
  q('old-knob', 'Old Wiring', 'Porcelain knobs and tubes in a 1920s attic, buried under new insulation.', 'Why is that a concern?',
    [['heat', 'Knob-and-tube needs open air to stay cool, and has no ground'], ['look', 'It looks old'], ['magnet', 'It attracts mice'], ['fine', 'It isn’t, it’s fine']],
    'heat', 'Knob-and-tube was designed to shed heat into open air. Buried in insulation, it can overheat.'),
  q('old-aluminum', 'Old Wiring', 'A 1970s house has aluminum branch wiring.', 'What do connections to it need?',
    [['rated', 'Devices or connectors rated for aluminum'], ['any', 'Any outlet works'], ['tape', 'Extra tape'], ['solder', 'Solder']],
    'rated', 'Aluminum expands and loosens at ordinary connections. Use parts rated for aluminum (marked CO/ALR) or approved connectors.'),
  q('old-two-prong', 'Old Wiring', 'No ground wire in the box. The owner wants three-prong outlets.', 'What’s one allowed option?',
    [['gfci', 'A GFCI outlet labeled "No equipment ground"'], ['jumper', 'Jump neutral to the ground screw'], ['adapter', 'A cheater plug'], ['paint', 'Paint the ground screw green']],
    'gfci', 'You saw this in the Old House: GFCI protection, labeled "No equipment ground." Never jump neutral to ground.'),
  q('old-fuse', 'Old Wiring', 'A fuse keeps blowing, so someone puts in a bigger fuse.', 'Why is that dangerous?',
    [['wire', 'The wire is the same size, and now it can overheat'], ['fine', 'It isn’t, it fixes the problem'], ['bill', 'It raises the bill'], ['noise', 'It’s noisy']],
    'wire', 'Same as Lesson 4’s breaker: the wire decides the size. A bigger fuse just lets the wire cook. You saw this in the basement in Lesson 11.'),
]

// Lesson 27: permits and inspections
const permitDay = [
  q('permit-why', 'Permits', 'Most places require a permit before you add new wiring.', 'Why?',
    [['inspect', 'So an inspector checks the work is safe'], ['tax', 'Just to collect fees'], ['paperwork', 'For paperwork only'], ['insurance', 'Only for insurance']],
    'inspect', 'Permits trigger inspections. An inspector catches problems before they’re hidden behind drywall.'),
  q('permit-roughin', 'Permits', 'New construction has two main electrical inspections.', 'When is the "rough-in" inspection?',
    [['before-walls', 'Before the walls are closed up'], ['after', 'After the house is finished'], ['never', 'It’s optional'], ['sale', 'When the house sells']],
    'before-walls', 'Rough-in happens with walls open, so the inspector can see the wiring and boxes. Final happens when everything’s installed.'),
  q('permit-nec', 'Permits', 'The National Electrical Code (NEC) is updated every 3 years.', 'Does every state use the newest version?',
    [['no', 'No, each state or city adopts its own edition'], ['yes', 'Yes, automatically'], ['federal', 'Yes, by federal law'], ['none', 'No one uses it']],
    'no', 'States and cities adopt the NEC on their own schedule, sometimes with local changes. Always check the local rules.'),
  q('permit-ahj', 'Permits', 'An inspector and an electrician disagree about a rule.', 'Who has the final word?',
    [['ahj', 'The local inspector (the "authority having jurisdiction")'], ['electrician', 'The electrician'], ['owner', 'The homeowner'], ['internet', 'Whoever finds it online first']],
    'ahj', 'The inspector, called the AHJ, has the final word. Good electricians learn what their local inspectors look for.'),
]

// Lesson 28: becoming an electrician
const careerDay = [
  q('career-path', 'The Trade', 'Most electricians start out the same way.', 'What’s the usual first step?',
    [['apprentice', 'An apprenticeship: paid work plus classes'], ['degree', 'A four-year degree'], ['master', 'Start as a master'], ['online', 'An online quiz']],
    'apprentice', 'Apprentices earn while they learn, working under licensed electricians and taking classes at the same time.'),
  // REVIEW: hours vary by state and program; 8,000 OJT hours is the common benchmark.
  q('career-length', 'The Trade', 'Apprenticeships take a while.', 'About how long is a typical electrical apprenticeship?',
    [['4-5', 'About 4 to 5 years'], ['6mo', '6 months'], ['1', '1 year'], ['10', '10 years']],
    '4-5', 'Usually 4 to 5 years, often around 8,000 hours on the job plus classroom time. It varies by state and program.'),
  q('career-ladder', 'The Trade', 'You’ve seen the ranks in this game.', 'What’s the usual order?',
    [['order', 'Apprentice → Journeyman → Master'], ['reverse', 'Master → Journeyman → Apprentice'], ['skip', 'Apprentice → Master'], ['helper', 'Journeyman → Helper']],
    'order', 'Apprentice, then journeyman (licensed to work on your own), then master (can pull permits and run jobs in many states).'),
  q('career-exam', 'The Trade', 'To become a journeyman, most states require an exam.', 'What’s it mostly about?',
    [['nec', 'The electrical code and theory, like this course'], ['math-only', 'Only math'], ['history', 'History of electricity'], ['none', 'There’s no exam']],
    'nec', 'Code, theory and calculations: what you’ve been practicing for 28 lessons.'),
]

// Lesson 29: final review
const reviewDay = [
  q('review-ohms', 'Level 1 Review', 'Quick math: a 1,800-watt space heater on 120 volts.', 'How many amps?',
    [['15', '15 amps'], ['18', '18 amps'], ['12', '12 amps'], ['150', '150 amps']],
    '15', '1,800 ÷ 120 = 15 amps. That fills a whole 15-amp circuit by itself.'),
  q('review-wire', 'Level 1 Review', 'A 20-amp breaker is feeding 14-gauge copper.', 'Pass or fail?',
    [['fail', 'Fail: 14-gauge is limited to 15 amps'], ['pass', 'Pass'], ['depends', 'Depends on the color'], ['pass-led', 'Pass if it’s for LEDs']],
    'fail', 'Lessons 4 and 15: 14-gauge, 15 amps. 12-gauge, 20 amps.'),
  q('review-gfci', 'Level 1 Review', 'One of these is the odd one out.', 'Which outlet does NOT normally need GFCI?',
    [['living', 'A living room wall outlet'], ['bath', 'Bathroom'], ['garage', 'Garage'], ['outdoor', 'Outdoor']],
    'living', 'Bathrooms, garages, outdoors, kitchen counters: GFCI. A regular living room outlet usually gets AFCI instead.'),
  q('review-test', 'Level 1 Review', 'The most important rule in the trade.', 'Before you touch any wire, what do you do?',
    [['test', 'Shut it off and test it'], ['look', 'Look at it carefully'], ['label', 'Trust the panel label'], ['quick', 'Touch it quickly']],
    'test', 'Test before you touch. Every time.'),
]

// Lesson 30: final inspection
const finalDay = [
  q('final-1', 'Level 1 Inspection', 'Level 1 inspection. A homeowner shows you their garage: no GFCI, a cord stapled to the wall, a buried junction box.', 'How many violations?',
    [['3', 'All three'], ['1', 'Just one'], ['2', 'Two'], ['0', 'None']],
    '3', 'All three. Garage GFCI (Lesson 20), cords aren’t permanent wiring (Lesson 11), and junction boxes stay accessible (Lesson 16).'),
  q('final-2', 'Level 1 Inspection', 'Bathroom: a 15-amp circuit, a GFCI outlet by the sink, and a fan-light over the shower rated for wet locations.', 'What fails?',
    [['circuit', 'The 15-amp circuit, since bathrooms need 20'], ['gfci', 'The GFCI'], ['fan', 'The fan-light'], ['none', 'Nothing fails']],
    'circuit', 'Bathroom outlets get a 20-amp circuit (Lesson 19). The rest passes.'),
  q('final-3', 'Level 1 Inspection', 'Subpanel in a detached garage: neutral and ground bars tied together.', 'Pass or fail?',
    [['fail', 'Fail: bond neutral and ground only at the main service'], ['pass', 'Pass'], ['depends', 'Pass if it’s labeled'], ['better', 'Pass, it’s extra safe']],
    'fail', 'Lesson 17: bonded once, at the main service. Subpanels keep them separate.', panel),
  q('final-4', 'Level 1 Inspection', 'You’ve inspected 30 lessons’ worth of rooms, panels and circuits.', 'What’s the most important habit in this trade?',
    [['safety', 'Safety first: test before you touch'], ['speed', 'Speed'], ['cheap', 'Using the cheapest parts'], ['skip', 'Skipping permits']],
    'safety', 'Every good electrician says the same thing. That’s Level 1. ⬆️'),
]

// Days 12-30, in order.
export const LATER_DAYS = [
  panelDay,
  outletDay,
  switchDay,
  gaugeDay,
  boxDay,
  groundDay,
  kitchenRulesDay,
  bathRulesDay,
  outdoorDay,
  lightingDay,
  twoFortyDay,
  toolsDay,
  shockDay,
  troubleDay,
  oldWiringDay,
  permitDay,
  careerDay,
  reviewDay,
  finalDay,
]
