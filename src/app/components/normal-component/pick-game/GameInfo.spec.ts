import { GameDefinition, GameInfo } from './GameInfo';

describe('GameInfo', () => {

    it('should list games synchronously and resolve a playable definition for every URL', async() => {
        // Given the games listed synchronously in the catalogue
        const games: GameInfo[] = GameInfo.getAllGames();

        // When every listed game is loaded
        const definitions: GameDefinition[] = await Promise.all(games.map((game: GameInfo) => game.load()));

        // Then each URL identifies a playable game with a tutorial
        expect(games.length).toBeGreaterThanOrEqual(46);
        expect(new Set(games.map((game: GameInfo) => game.urlName)).size).toBe(games.length);
        for (const [index, definition] of definitions.entries()) {
            const game: GameInfo = games[index];
            expect(definition.component).withContext(game.urlName).toBeDefined();
            expect(definition.rules.getInitialNode(definition.getRulesConfig()))
                .withContext(game.urlName).toBeDefined();
            expect(definition.tutorial.tutorial.length).withContext(game.urlName).toBeGreaterThan(0);
        }
    });
});
