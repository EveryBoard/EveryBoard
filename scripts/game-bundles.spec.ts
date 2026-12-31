import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkGameBundles, Stats } from './game-bundles';

const hive: string = 'src/app/games/hive/HiveDefinition.ts';
const rules: string = 'games/dist/games/hive/HiveRules.js';

function build(): Stats {
    return {
        inputs: {
            [hive]: { imports: [{ path: rules, kind: 'import-statement' }] },
        },
        outputs: {
            'main.js': {
                entryPoint: 'src/main.ts',
                imports: [{ path: 'hive.js', kind: 'dynamic-import' }],
                inputs: {},
            },
            'hive.js': {
                entryPoint: hive,
                imports: [{ path: 'main.js', kind: 'import-statement' }],
                inputs: { [hive]: { bytesInOutput: 50 } },
            },
        },
    };
}

test('reports game rules reached through a static dependency of the initial bundle', () => {
    // Given a shared startup chunk accidentally imports Hive rules
    const stats: Stats = build();
    stats.outputs['main.js'].imports.push({ path: 'common.js', kind: 'import-statement' });
    stats.outputs['common.js'] = { imports: [], inputs: { [rules]: { bytesInOutput: 20 } } };

    // When checking the game
    const failures: string[] = checkGameBundles(stats, { Hive: hive });

    // Then the diagnostic identifies the game, source and offending chunk
    assert.match(failures.join('\n'), /Hive.*HiveRules.js.*common.js/);
});

test('rejects a game chunk with no dynamic import from the initial graph', () => {
    // Given a build still contains a Hive output but the registry no longer loads it
    const stats: Stats = build();
    stats.outputs['main.js'].imports = [];

    // When checking its entry point
    const failures: string[] = checkGameBundles(stats, { Hive: hive });

    // Then an orphan output cannot pass as a lazy game
    assert.match(failures.join('\n'), /Hive.*dynamic entry/);
});

test('requires a separate entry point for each selectable game', () => {
    // Given two games registered with the same dynamic entry
    const stats: Stats = build();

    // When checking both registrations
    const failures: string[] = checkGameBundles(stats, { Hive: hive, Other: hive });

    // Then the conflict identifies both games
    assert.match(failures.join('\n'), /Other.*Hive/);
});

test('allows separate variant entries sharing a lazy rules chunk and initial infrastructure', () => {
    // Given two games share rules and both use the application shell
    const stats: Stats = build();
    const variant: string = 'src/app/games/hive/VariantDefinition.ts';
    const shell: string = 'src/app/components/GameInfo.ts';
    stats.outputs['main.js'].inputs[shell] = { bytesInOutput: 20 };
    stats.outputs['main.js'].imports.push({ path: 'variant.js', kind: 'dynamic-import' });
    stats.inputs[hive].imports.push({ path: shell, kind: 'import-statement' });
    stats.inputs[variant] = stats.inputs[hive];
    stats.outputs['hive.js'].imports.push({ path: 'rules.js', kind: 'import-statement' });
    stats.outputs['rules.js'] = { imports: [], inputs: { [rules]: { bytesInOutput: 20 } } };
    stats.outputs['variant.js'] = {
        entryPoint: variant,
        imports: stats.outputs['hive.js'].imports,
        inputs: { [variant]: { bytesInOutput: 50 } },
    };

    // When checking their independent downloads
    const failures: string[] = checkGameBundles(stats, { Hive: hive, Variant: variant });

    // Then both games pass
    assert.deepEqual(failures, []);
});

test('rejects a registration without a dynamic import', () => {
    // Given one game has no loader entry
    const stats: Stats = build();

    // When checking the entire registry
    const failures: string[] = checkGameBundles(stats, { Hive: hive, P4: undefined });

    // Then the missing game is named
    assert.deepEqual(failures, ['P4 has no dynamic entry']);
});

test('rejects a build missing the source graph for a game', () => {
    // Given an output still advertises Hive but its source dependencies are missing
    const stats: Stats = build();
    stats.inputs = {};

    // When checking for eager dependencies
    const failures: string[] = checkGameBundles(stats, { Hive: hive });

    // Then incomplete statistics cannot certify that the game is lazy
    assert.match(failures.join('\n'), /Hive.*source/);
});

test('rejects shared game UI in the initial download', () => {
    // Given two games share a drawing component accidentally bundled at startup
    const stats: Stats = build();
    const ring: string = 'src/app/games/common/ring/ring.component.ts';
    const yinsh: string = 'src/app/games/yinsh/YinshDefinition.ts';
    const encapsule: string = 'src/app/games/encapsule/EncapsuleDefinition.ts';
    for (const entry of [yinsh, encapsule]) {
        stats.inputs[entry] = { imports: [{ path: ring, kind: 'import-statement' }] };
        stats.outputs['main.js'].imports.push({ path: entry + '.js', kind: 'dynamic-import' });
        stats.outputs[entry + '.js'] = { entryPoint: entry, imports: [], inputs: {} };
    }
    stats.outputs['main.js'].inputs[ring] = { bytesInOutput: 20 };

    // When checking both games
    const failures: string[] = checkGameBundles(stats, { Yinsh: yinsh, Encapsule: encapsule });

    // Then the diagnostic identifies both affected games
    assert.match(failures.join('\n'), /Yinsh.*ring.component.ts.*main.js/);
    assert.match(failures.join('\n'), /Encapsule.*ring.component.ts.*main.js/);
});
