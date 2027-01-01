import fs from 'node:fs';
import process from 'node:process';

import { checkGameBundles, Stats } from './game-bundles';

const stats: Stats = JSON.parse(fs.readFileSync('dist/everyboard/browser-stats.json', 'utf8'));
const failures: string[] = checkGameBundles(stats);
if (failures.length > 0) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
} else {
    console.log('No game code in the initial download.');
}
