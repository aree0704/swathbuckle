// How each driver likes to race. `cutter` seeks standing grass, `saver` holds the bag for later,
// `bold` tries gaps nobody has opened, `line` is the side they favour, `skill` is how cleanly they drive.

export const TEMPERAMENTS = {
  nell: { cutter: 0.45, saver: 0.4, bold: 0.6, line: 0.5, skill: 0.96, says: 'steady' },
  duke: { cutter: 0.7, saver: 0.6, bold: 0.35, line: -2, skill: 0.95, says: 'opens lanes for all' },
  reel: { cutter: 0.05, saver: 0.2, bold: 0.2, line: 1, skill: 0.98, says: 'follows and pounces' },
  unit: { cutter: 0.12, saver: 0.7, bold: 0.45, line: 0, skill: 1.0, says: 'perfect lines, no manners' },
  puffin: { cutter: 0.65, saver: 0.15, bold: 0.8, line: 3, skill: 0.93, says: 'goes anywhere, stops nowhere' },
  lady: { cutter: 0.3, saver: 0.8, bold: 0.15, line: -1, skill: 0.96, says: 'waits, then sails past' },
  quick: { cutter: 0.35, saver: 0.25, bold: 0.7, line: 2, skill: 0.97, says: 'never the same line twice' },
  damson: { cutter: 0.5, saver: 0.5, bold: 0.5, line: -3, skill: 0.95, says: 'late, loud, last-lap boost' },
};
