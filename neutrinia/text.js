// Every word the player sees. To add Sinhala or Tamil, copy `en`, translate the values and pick it in `T`.
const en = {
  title: 'Neutrinia Run', story: 'Malnuto has stolen the Core of Balance. Run through the four lands, eat what your body needs, and win it back.',
  how: ['Swipe left or right to change lane', 'Swipe up or tap to jump', 'Keep all five bars in the green'], howKeys: ['← → change lane', '↑ or space to jump', 'Keep all five bars in the green'],
  alex: 'Alex', luna: 'Luna', soundOn: 'Sound on', soundOff: 'Sound off', paused: 'Paused', resume: 'Keep running', restart: 'Start again', again: 'Run again', home: 'New player', loading: 'Waking up Neutrinia…',
  bars: { carb: 'Energy', fat: 'Reserve', protein: 'Jump', shield: 'Shield', water: 'Water' },
  foods: { rice: ['Red rice', 'slow, steady energy'], potato: ['Sweet potato', 'slow, steady energy'], chickpeas: ['Chickpeas', 'slow, steady energy'], avocado: ['Avocado', 'fat your body keeps in reserve'], cashew: ['Cashews', 'fat your body keeps in reserve'],
    egg: ['Egg', 'protein builds muscle'], fish: ['Fish', 'protein builds muscle'], dhal: ['Dhal', 'protein builds muscle'], mango: ['Mango', 'vitamins A and C help your defences'], gotukola: ['Gotukola', 'leafy greens, packed with nutrients'], carrot: ['Carrot', 'your body makes vitamin A from it'], milk: ['Milk', 'calcium for strong bones'],
    glass: ['Water', 'keeps you cool and moving'], thambili: ['Thambili', 'water for a hot day'] },
  lands: [
    { who: 'Carbo', name: "Carbo's Fields", say: 'I am Carbo. My foods are the fuel you burn first. Keep some in the tank, but not too much!' },
    { who: 'Proteon', name: "Proteon's Hills", say: 'I am Proteon. Protein builds the muscle that lifts you. When Jump is empty, you cannot jump.' },
    { who: 'Lipidara', name: "Lipidara's Dry Plain", say: 'I am Lipidara. When Energy runs out, my Reserve takes over. It is hot here, so drink!' },
    { who: 'Vitara and Mineralis', name: 'The Germ Marsh', say: 'We are Vitara and Mineralis. We help your body fight germs. Fill your Shield before the fog!' },
    { who: 'Malnuto', name: 'Malnuto', say: 'You need ALL five in the green to hurt me. Nobody ever manages that!' }],
  low: { carb: 'Energy is out. Your Reserve is burning', tired: 'No fuel left. Find Energy or Reserve food', protein: 'Not enough protein to jump', water: 'You are drying out. Find water', shield: 'No Shield! The germs are getting in' },
  heavy: 'Too much fuel at once. You feel slow until you burn it', fizz: ['Whoosh!', 'A sugar rush! So fast… for now'], hit: 'Ouch! Keep going', fell: 'Splash!', heart: 'Rested. One heart back',
  attack: { wave: 'Shockwave! Jump', germs: 'Germ fog! Shield up', heat: 'Heat blast! Your water is draining', fizz: 'Sugar trick! Change lane' }, charging: 'In balance! Charging', need: 'Too little: ', over: 'Too much: ', beam: ['Balance beam!', 'You won back a piece of the Core'],
  sage: 'Sage Fiber', listen: 'Listen…', next: 'Next', go: 'Keep running', finish: 'See how you did', ready: 'Ready…', goNow: 'Go!',
  // Keep these the same, word for word, as the recordings in audio/en (one file per id).
  lessons: {
    start: ['Your five bars', 'Hello, young hero! I am Sage Fiber. See the five bars at the top? Each one is a job that food does in your body. Keep all five in the green, and you will be ready for Malnuto.'],
    land0: ['Carbohydrates: your fuel', "This is Carbo's land. Red rice, chickpeas and sweet potato are full of carbohydrates, the fuel your body burns first. They let that fuel out slowly, so you can keep running for a long time."],
    land1: ['Protein: your muscles', 'Rivers and logs ahead! To jump, you need strong muscles. Eggs, fish and dhal give you protein, and protein builds and repairs your muscles. Watch your Jump bar. Every leap uses some.'],
    land2: ['Water, and your reserve', 'Phew, it is hot here! You sweat, so your water drops fast. Keep drinking. And when your Energy runs out, your body turns to its reserve of fat. Nuts and avocado help keep that reserve filled.'],
    land3: ['Vitamins and minerals: your shield', 'Careful. Germs live in this fog. Vitamins and minerals help your body fight them. Mango, carrot, gotukola and milk fill your Shield. Fill it up before you go in.'],
    land4: ['The secret is balance', 'Malnuto! He is strong when your body is missing something. No single food can beat him. Find the bar that is low, and eat what you need. When all five are green, your balance beam will fire!'],
    fizz: ['Why did you slow down?', "Ah, that drink was a trick! It is packed with sugar. The sugar rushes in, and you feel fast. Then the rush fades, and you slow down. It gave you no protein and no vitamins either. Red rice and sweet potato keep you going much longer."],
    heavy: ['Why do you feel slow?', 'Feeling slow? You took in more fuel than you are using. Your body puts the extra away in its store. A little store is good. But filling up again and again is hard work for your body. Keep moving, and choose a different food next.'],
    jump: ["Why can't you jump?", 'You tried to jump, but your legs had no power. Muscles are built from protein, and your Jump bar is empty. Look for a red circle. An egg, some fish or some dhal, and you will leap again!'],
    reserve: ['How are you still running?', 'Your Energy has run out, and yet you are still running! That is your reserve of fat at work. Your body saves it for times like this. It will not last for ever, so look for red rice, chickpeas or sweet potato.'],
    tired: ['Why are you so slow?', 'You are out of fuel. Your Energy is empty, and so is your Reserve. With nothing to burn, your body slows right down. Look for the yellow circles first. Red rice, chickpeas and sweet potato will get you moving.'],
    water: ['Why are you so tired?', 'You are drying out! More than half of your body is water, and you lose some every time you sweat. Without enough, you feel tired and slow. Look for the blue circles, and drink some water or thambili.'],
    shield: ['How did the germs get in?', 'Ouch! The germs got through, because your Shield was empty. Your body needs vitamins and minerals to fight germs well. Look for the green circles. Fruit, leafy greens and milk will build your Shield again.'],
    won: ['One last secret', 'You did it! Neutrinia is in balance again. And do you know what my job is? I am fibre! I keep your tummy moving. You will find me in fruit, vegetables, beans and whole grains.'],
    fizz2: ['Another sugar rush', 'Another sugar rush! Fast for a moment, then you slow down. Slow foods last longer.'], heavy2: ['Too much fuel', 'Too much fuel at once. Burn some off, and choose a different colour.'], jump2: ['No protein, no jump', 'No protein, no jump! Your muscles need egg, fish or dhal.'],
    tired2: ['Out of fuel', 'Out of fuel again! Red rice, chickpeas or sweet potato will get you going.'], water2: ['Time to drink', 'You are drying out again. Follow the blue circles, and drink!'], shield2: ['Shield empty', 'Your Shield is empty. Fruit, greens and milk will help you fight those germs.']
  },
  board: { slow: 'rice and sweet potato', fizz: 'sugary drink', time: 'time', store: 'store', energy: 'Energy', reserve: 'Reserve' },
  // ---- making a hero, and what can be won
  // ---- stop and think (for players up to 10)
  think: 'Think', thinkTitle: 'Stop and think', thinkAsk: 'What does your body need now?', you: 'You are here', stay: 'Stay in my lane', firstJump: { log: 'First, jump the log!', river: 'First, jump the river!', fog: 'First, germ fog! Is your Shield full?' },
  state: { low: 'low', good: 'good', full: 'full' }, lane: { rock: ['Rock', 'It will hurt'], fizz: ['Sugary drink', 'A quick rush, then tired'], clear: ['Clear road', 'Nothing here'] },
  // ---- age groups and their speeds, slowest first
  groups: ['5 to 7', '8 to 10', '11 to 15', 'Above 15'], paces: ['Gentle', 'Steady', 'Fast', 'Super fast'], howOld: 'How old are you?', howOldSay: 'Before we run, how old are you? Tap your age, and I will find the best speed for you.', pickPace: 'Pick your speed', pickPaceSay: 'You can change it any time.', pace: 'Speed: ', changeAge: 'Change age group',
  make: 'Make your hero', play: 'Run!', mine: 'My hero', begin: 'Start running', fresh: 'New player',
  // ---- who is playing. Asked after the first land, so that children play first.
  askText: 'Great running! What shall I call you? Make up a fun nickname, not your real name. And tell me how old you are, so I can save your hero.', nick: 'Nickname', nickHint: 'Like Tiger or Star', age: 'Age', saveMe: 'Save my hero', later: 'Not now', kept: 'Saved on this device only.',
  iosHint: 'On iPhone: tap Share, then Add to Home Screen, before you play. Then your hero stays saved.',
  player: 'Player', playing: 'Playing as ', change: 'Change player', whoTitle: 'Who is playing?', back: 'Back', grown: 'For grown-ups',
  grownText: 'Everything is saved on this device only. Nothing is sent unless you share it.', share: 'Share results', copied: 'Copied. Paste it into a message or a sheet', noShare: 'Could not share. Try again', remove: 'Remove', sureRemove: 'Tap again', none: 'No runs yet',
  line: (runs, wins, best) => `${runs} ${runs === 1 ? 'run' : 'runs'}, ${wins} won, best balance ${best}%`, years: a => a ? `age ${a}` : 'age not given', mix: 'Surprise me', tabs: { body: 'Body', clothes: 'Clothes', gear: 'Armour' },
  part: { skin: 'Skin', hair: 'Hair', hairC: 'Hair colour', top: 'Top', leg: 'Shorts', shoe: 'Shoes', pack: 'Backpack' }, hair: { spiky: 'Spiky', short: 'Short', curly: 'Curly', tail: 'Ponytail', bob: 'Bob', buns: 'Buns', wavy: 'Long' },
  wear: 'Tap armour to put it on or take it off', locked: 'How to win it: ', gift: 'You won armour!', little: 'Little win!', done: (n, m) => ` (${n} of ${m} so far)`, count: (n, m) => `${n} of ${m} won`, newWins: 'You won',
  gear: {
    boots: ['Energy Boots', "Cross Carbo's Fields", 'From Carbo, guardian of energy'], gauntlets: ['Power Gloves', "Cross Proteon's Hills", 'From Proteon, guardian of growth'], belt: ['Reserve Belt', "Cross Lipidara's Dry Plain", 'From Lipidara, guardian of the reserve'],
    plate: ['Shield Armour', 'Cross the Germ Marsh', 'From Vitara and Mineralis'], crown: ['Crown of Balance', 'Beat Malnuto', 'The Core of Balance is yours'],
    cape: ['Rainbow Cape', 'Eat all five kinds of food in one run', 'You ate all five kinds of food'], wings: ['Leaper Wings', 'Jump 10 rivers', 'You jumped 10 rivers'], pads: ['Star Shoulders', 'Dodge 15 sugar tricks', 'You dodged 15 sugar tricks'],
    goggles: ['Germ Goggles', 'Cross 6 germ fogs without losing a heart', 'You beat 6 germ fogs'], flask: ['Water Flask', 'Cross the Dry Plain without running dry', 'You kept drinking in the heat'], trail: ['Star Trail', 'Keep all five bars green for 35 seconds', 'All five bars green for 35 seconds'],
    band: ['Comeback Band', 'Get up again and finish the land', 'You got up and tried again'], medal: ['Explorer Medal', 'Taste all 14 foods', 'You tasted all 14 foods'] },
  downTitle: 'Catch your breath', down: { germs: 'The germs got through. Vitamins and minerals fill your Shield.', water: 'You ran dry. Water keeps your body working and cool.', tired: 'You ran out of fuel. Rice and chickpeas refill Energy; nuts and avocado fill your Reserve.', hit: 'That was a tough stretch. You know what is coming now.', fell: 'You could not clear the water. Eggs, fish and dhal give you Jump.' }, retry: 'Go again from here',
  won: 'Neutrinia is in balance', wonSay: 'No single food did it. You needed all five.', did: { carb: ['Energy', n => `${n} m run on it`], fat: ['Reserve', n => n ? `carried you ${n} m when Energy ran out` : 'full and ready, just in case'], protein: ['Jump', n => `${n} jumps powered`], shield: ['Shield', n => `${n} seconds of germs held off`], water: ['Water', n => `${n} drinks kept you going`] },
  balanced: n => `In balance for ${n}% of the run`, best: 'Best balance', hearts: 'hearts left'
};
export const T = en;
