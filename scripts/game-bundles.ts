type Dependency = { path: string; kind: string };
type Module = { imports: Dependency[] };
type Output = Module & {
    entryPoint?: string;
    inputs: Record<string, { bytesInOutput: number }>;
};

export type Stats = {
    inputs: Record<string, Module>;
    outputs: Record<string, Output>;
};

function staticDependencies(
    graph: Record<string, Module>,
    roots: string[],
    include: (path: string) => boolean,
): Set<string> {
    const reached: Set<string> = new Set(roots);
    for (const file of reached) {
        for (const dependency of graph[file]?.imports ?? []) {
            if (dependency.kind !== 'dynamic-import' && include(dependency.path)) {
                reached.add(dependency.path);
            }
        }
    }
    return reached;
}

export type Registry = Record<string, string | undefined>;

export function checkGameBundles(stats: Stats, games: Registry, pending: ReadonlySet<string> = new Set()): string[] {
    const failures: string[] = [];
    const roots: string[] = Object.keys(stats.outputs).filter((file: string) => {
        const entry: string | undefined = stats.outputs[file].entryPoint;
        return entry === 'src/main.ts' || entry?.startsWith('angular:polyfills:');
    });
    const initial: Set<string> = staticDependencies(stats.outputs, roots, (file: string) => file in stats.outputs);
    const dynamicEntries: Set<string> = new Set();
    for (const file of initial) {
        for (const dependency of stats.outputs[file].imports) {
            const target: string | undefined = stats.outputs[dependency.path]?.entryPoint;
            if (dependency.kind === 'dynamic-import' && target !== undefined) {
                dynamicEntries.add(target);
            }
        }
    }
    const owners: Map<string, string> = new Map();
    for (const [name, entry] of Object.entries(games)) {
        if (entry === undefined) {
            if (!pending.has(name)) {
                failures.push(`${name} has no dynamic entry`);
            }
            continue;
        }
        if (pending.has(name)) {
            failures.push(`Remove ${name} from the pending list in scripts/check-game-bundles.ts`);
        }
        const owner: string | undefined = owners.get(entry);
        if (owner !== undefined) {
            failures.push(`${name} shares its entry with ${owner}`);
        }
        owners.set(entry, name);
        if (!dynamicEntries.has(entry)) {
            failures.push(`${name} has no dynamic entry for ${entry}`);
        }
        if (stats.inputs[entry] === undefined) {
            failures.push(`${name} has no source graph for ${entry}`);
            continue;
        }
        // Stop at infrastructure such as GameInfo, which references the entire registry.
        const sources: Set<string> = staticDependencies(stats.inputs, [entry], (file: string) =>
            file.startsWith('src/app/games/') || file.startsWith('games/dist/games/') || file.startsWith('games/dist/public/'));
        for (const file of initial) {
            for (const source of sources) {
                // Shared drawing components can also be used by other games.
                if (source.startsWith('src/app/games/common/')) {
                    continue;
                }
                if (stats.outputs[file].inputs[source]?.bytesInOutput > 0) {
                    failures.push(`${name} includes ${source} in initial chunk ${file}`);
                }
            }
        }
    }
    return failures;
}
