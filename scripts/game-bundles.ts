type Output = {
    entryPoint?: string;
    imports: { path: string; kind: string }[];
    inputs: Record<string, { bytesInOutput: number }>;
};

export type Stats = { outputs: Record<string, Output> };

const gameDirectories: string[] = ['src/app/games/', 'games/dist/games/', 'games/dist/public/'];

export function checkGameBundles({ outputs }: Stats): string[] {
    const initial: Set<string> = new Set();
    for (const [file, output] of Object.entries(outputs)) {
        if (output.entryPoint === 'src/main.ts' || output.entryPoint?.startsWith('angular:polyfills:')) {
            initial.add(file);
        }
    }
    if (![...initial].some((file: string) => outputs[file].entryPoint === 'src/main.ts')) {
        return ['Could not find src/main.ts in the build statistics.'];
    }
    const failures: string[] = [];
    // Set iteration visits newly added chunks once, even when imports form cycles.
    for (const file of initial) {
        const output: Output = outputs[file];
        for (const dependency of output.imports) {
            if (dependency.kind !== 'dynamic-import' && dependency.path in outputs) {
                initial.add(dependency.path);
            }
        }
        for (const [source, input] of Object.entries(output.inputs)) {
            if (input.bytesInOutput > 0 && gameDirectories.some((dir: string) => source.startsWith(dir))) {
                failures.push(`${source} is in initial chunk ${file}`);
            }
        }
    }
    return failures;
}
