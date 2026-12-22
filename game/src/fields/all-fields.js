// Every hand-made field, in cup order, with its hidden gaps dug where they pay.
import { makeRandom } from '../maths/random.js';
import { smoothPath } from '../maths/smooth-path.js';
import barleyMow from './barley-mow.js';
import blueMonday from './blue-monday.js';
import cloverDown from './clover-down.js';
import fernHollow from './fern-hollow.js';
import { chooseGaps } from './find-gaps.js';
import frostFurlong from './frost-furlong.js';
import goldenhall from './goldenhall.js';
import heronFlats from './heron-flats.js';
import longAcre from './long-acre.js';
import purpleLey from './purple-ley.js';
import redLetter from './red-letter.js';
import stalkStreet from './stalk-street.js';
import sunnySide from './sunny-side.js';

const digGaps = (plan) => (plan.gaps ? plan : { ...plan, gaps: chooseGaps(smoothPath(plan.points, true, 1), plan.halfWidth, makeRandom(plan.seed), plan.gapNames) });

export const FIELDS = [longAcre, goldenhall, sunnySide, cloverDown, redLetter, stalkStreet, heronFlats, blueMonday, purpleLey, barleyMow, fernHollow, frostFurlong].map(digGaps);
export const fieldById = (id) => FIELDS.find((f) => f.id === id) ?? FIELDS[0];
