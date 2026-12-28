import { MancalaConfig } from '../../common/MancalaConfig';
import { MancalaNode } from '../../common/MancalaRules';
import { MancalaState } from '../../common/MancalaState';
import { BaAwaMoveGenerator } from '../BaAwaMoveGenerator';
import { BaAwaRules } from '../BaAwaRules';

describe('BaAwaMoveGenerator', () => {

    let moveGenerator: BaAwaMoveGenerator;
    const defaultConfig: MancalaConfig = BaAwaRules.get().getDefaultRulesConfig();

    beforeEach(() => {
        moveGenerator = new BaAwaMoveGenerator();
    });

    it('should propose all move at first turn', () => {
        // Given initial node
        const initialState: MancalaState = BaAwaRules.get().getInitialState(defaultConfig);
        const initialNode: MancalaNode = new MancalaNode(initialState);

        // Then we should have one move per house
        expect(moveGenerator.getListMoves(initialNode, defaultConfig).length).toEqual(defaultConfig.width);
    });

});
