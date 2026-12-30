import { GameDefinition, GameInfo } from './GameInfo';

describe('GameInfo', () => {

    it('should list games synchronously and resolve a playable definition for every URL', async() => {
        const games: GameInfo[] = GameInfo.getAllGames();
        expect(new Set(games.map((game: GameInfo) => game.urlName)).size).toBeGreaterThanOrEqual(46);
        for (const game of games) {
            const definition: GameDefinition = await game.load();
            expect(definition.component).withContext(game.urlName).toBeDefined();
            expect(definition.rules.getInitialNode(definition.getRulesConfig()))
                .withContext(game.urlName).toBeDefined();
            expect(definition.tutorial.tutorial.length).withContext(game.urlName).toBeGreaterThan(0);
        }
    });
});
