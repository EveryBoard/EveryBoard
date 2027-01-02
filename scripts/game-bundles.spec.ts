import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkGameBundles, Stats } from './game-bundles';

test('rejects a game component in the main bundle', () => {
    // Given a game component bundled directly into the application
    const component: string = 'src/app/games/hive/hive.component.ts';
    const stats: Stats = { outputs: {
        'main.js': { entryPoint: 'src/main.ts', imports: [], inputs: { [component]: { bytesInOutput: 20 } } },
    } };

    // When checking the initial download
    const failures: string[] = checkGameBundles(stats);

    // Then the error identifies the component and its chunk
    assert.deepEqual(failures, [`${component} is in initial chunk main.js`]);
});

test('rejects game rules in a statically imported chunk', () => {
    // Given a startup dependency that includes game rules
    const rules: string = 'games/dist/games/hive/HiveRules.js';
    const stats: Stats = { outputs: {
        'main.js': { entryPoint: 'src/main.ts', imports: [{ path: 'shared.js', kind: 'import-statement' }], inputs: {} },
        'shared.js': { imports: [], inputs: { [rules]: { bytesInOutput: 20 } } },
    } };

    // When checking the initial download
    const failures: string[] = checkGameBundles(stats);

    // Then the error identifies the indirect dependency
    assert.deepEqual(failures, [`${rules} is in initial chunk shared.js`]);
});

test('allows lazy games to share dependencies', () => {
    // Given two games that load the same drawing component on demand
    const imports: { path: string; kind: string }[] = [{ path: 'ring.js', kind: 'import-statement' }];
    const stats: Stats = { outputs: {
        'main.js': {
            entryPoint: 'src/main.ts',
            imports: [{ path: 'yinsh.js', kind: 'dynamic-import' }, { path: 'encapsule.js', kind: 'dynamic-import' }],
            inputs: {},
        },
        'yinsh.js': { imports, inputs: {} },
        'encapsule.js': { imports, inputs: {} },
        'ring.js': { imports: [], inputs: { 'src/app/games/common/ring/ring.component.ts': { bytesInOutput: 20 } } },
    } };

    // When checking the initial download
    const failures: string[] = checkGameBundles(stats);

    // Then the shared component stays outside the initial download
    assert.deepEqual(failures, []);
});
