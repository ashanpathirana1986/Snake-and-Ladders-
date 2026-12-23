# Neutrinia Run

A 3D running game that teaches children what food does in the body. Trial version.

- Words: `text.js` (translate here), voice: `audio/en`, lengths in `voice.js`
- Speeds for the four age groups: `PACES` in `rules.js`; who may pick which: `slowest` in `profiles.js`
- Think button (players up to 10): what it shows is `ahead` in `rules.js`, who gets it is `thinks` in `profiles.js`
- Rules: `rules.js`, lessons: `lessons.js`, drawings: `board.js`, 3D: `models.js` and `scene.js`, materials and textures: `paint.js`
- Players and results: `profiles.js` (kept on the device; nothing is sent)
- Little wins: `rewards.js` (what earns what), `hero.js` (the hero and armour)
- Check the rules after any change: `node test.mjs`

Uses three.js (MIT) and the Baloo 2 font (OFL).
