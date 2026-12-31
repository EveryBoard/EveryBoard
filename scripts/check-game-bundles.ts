import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

import ts from 'typescript';

import { checkGameBundles, Registry, Stats } from './game-bundles';

// Remove each group as it migrates. A reverted registration must still fail the check.
const pending: Set<string> = new Set([
    'Go', 'ZoomedGo', 'TriangularGo', 'HexagonalGo', 'Reversi', 'ToricReversi',
    'Bashni', 'InternationalCheckers', 'Lasca', 'Awale', 'BaAwa', 'Kalah', 'Brandhub', 'Hnefatafl', 'Tablut',
    'Abalone', 'Apagos', 'Coerceo', 'ConnectSix', 'Conspirateurs', 'Diaballik', 'Diam', 'Dvonn',
    'Encapsule', 'Epaminondas', 'Gipf', 'Hexodia', 'Kamisado', 'LinesOfAction', 'Lodestone',
    'MartianChess', 'P4', 'Pentago', 'Pente', 'Pylos', 'Quarto', 'QuebecCastles', 'Quixo',
    'Sahara', 'Siam', 'Six', 'Squarz', 'Teeko', 'Trexo', 'Yinsh',
]);

const registryPath: string = 'src/app/components/normal-component/pick-game/GameInfo.ts';

function findEntry(node: ts.Node): string | undefined {
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        const specifier: ts.Expression = node.arguments[0];
        if (ts.isStringLiteral(specifier)) {
            return path.posix.join(path.posix.dirname(registryPath), specifier.text + '.ts');
        }
    }
    return ts.forEachChild(node, findEntry);
}

// Read the registration arguments without executing Angular or loading game code in Node.
function readRegistry(): Registry {
    const source: ts.SourceFile = ts.createSourceFile(registryPath, fs.readFileSync(registryPath, 'utf8'), ts.ScriptTarget.Latest);
    const games: Registry = {};
    function visit(node: ts.Node): void {
        if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'GameInfo') {
            const args: ts.NodeArray<ts.Expression> | undefined = node.arguments;
            if (args === undefined || args.length < 3 || !ts.isStringLiteral(args[1])) {
                throw new Error('Expected a literal game URL name and a loader in GameInfo.ts');
            }
            games[args[1].text] = findEntry(args[2]);
        }
        ts.forEachChild(node, visit);
    }
    visit(source);
    if (Object.keys(games).length === 0) {
        throw new Error('No GameInfo registrations found');
    }
    return games;
}

const stats: Stats = JSON.parse(fs.readFileSync('dist/everyboard/browser-stats.json', 'utf8'));
const games: Registry = readRegistry();
const failures: string[] = checkGameBundles(stats, games, process.argv.includes('--all') ? new Set() : pending);
if (failures.length > 0) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
} else {
    const migrated: string[] = Object.keys(games).filter((game: string) => games[game] !== undefined);
    console.log(`Verified ${migrated.length} of ${Object.keys(games).length} game bundles: ${migrated.join(', ')}`);
}
