// Decides WHEN Sage Fiber stops the game to teach. Pure logic: the words are in text.js, the drawings in board.js, the voice in audio/.
// Each lesson: bar = which bar it is about; foods = shown in the drawing; fix = what to put in the child's path afterwards.
export const LESSONS = {
  start: { foods: ['rice', 'avocado', 'egg', 'mango', 'glass'] },
  land0: { bar: 'carb', foods: ['rice', 'chickpeas', 'potato'] }, land1: { bar: 'protein', foods: ['egg', 'fish', 'dhal'] }, land2: { bar: 'water', foods: ['glass', 'thambili', 'cashew', 'avocado'] },
  land3: { bar: 'shield', foods: ['mango', 'carrot', 'gotukola', 'milk'] }, land4: { foods: ['rice', 'avocado', 'egg', 'mango', 'glass'] },
  fizz: { bar: 'carb', foods: ['rice', 'chickpeas'], fix: 'carb' }, heavy: { bar: 'carb', foods: ['rice', 'avocado', 'potato', 'cashew'] }, jump: { bar: 'protein', foods: ['egg', 'fish', 'dhal'], fix: 'protein' },
  reserve: { bar: 'fat', foods: ['rice', 'chickpeas', 'potato'], fix: 'carb' }, tired: { bar: 'carb', foods: ['rice', 'chickpeas', 'potato'], fix: 'carb' }, water: { bar: 'water', foods: ['glass', 'thambili'], fix: 'water' },
  shield: { bar: 'shield', foods: ['mango', 'gotukola', 'milk'], fix: 'shield' }, won: { foods: ['mango', 'gotukola', 'dhal', 'chickpeas'] }
};
export const REPEATS = ['fizz', 'heavy', 'jump', 'tired', 'water', 'shield'];   // the same mistake again gets a short reminder, id + '2'
export const REST = 12;                                                        // seconds of play before the same reminder may return
const LOW = { protein: 'jump', carb: 'reserve', tired: 'tired', water: 'water', shield: 'shield' };

export const newTeacher = (knowsLands = false) => ({ seen: {}, at: {}, count: {}, queue: [], knowsLands });
export function hear(t, e, now, jumpEmpty) {
  let id = null;
  if (e.type === 'land') { if (t.knowsLands) return; if (e.land === 0) push(t, 'start', now); id = 'land' + e.land; }
  else if (e.type === 'low') id = LOW[e.bar]; else if (e.type === 'heavy') id = 'heavy'; else if (e.type === 'slump') id = 'fizz'; else if (e.type === 'won') id = 'won';
  else if (e.type === 'hurt' && e.why === 'fell' && jumpEmpty) id = 'jump';
  if (id) push(t, id, now);
}
function push(t, id, now) {
  if (REPEATS.includes(id) && !(t.at[id] > now - 3)) t.count[id] = (t.count[id] || 0) + 1;      // how often each mistake happened, for the results
  if (!t.seen[id]) { t.seen[id] = 1; t.at[id] = now; t.queue.push(id); return; }
  if (!REPEATS.includes(id) || now - t.at[id] < REST) return;
  t.at[id] = now; t.queue.push(id + '2');
}
export const base = id => id.replace(/2$/, m => LESSONS[id] ? m : '');
