import { MGPMap } from '@everyboard/lib';

import { Direction } from '../direction/Direction';

import { EightDirectionSquareTopology } from './EightDirectionSquareTopology';
import { HexagonalTopology } from './HexagonalTopology';
import { OrthogonalSquareTopology } from './OrthogonalSquareTopology';
import { Topology } from './Topology';
import { TopologyID } from './TopologyID';
import { TriangularTopology } from './TriangularTopology';

export class TopologyMap {

    private static readonly topologyMap: MGPMap<TopologyID, Topology<Direction>> =
        new MGPMap<TopologyID, Topology<Direction>>([
            { key: 'SQUARE (4)', value: new OrthogonalSquareTopology() },
            { key: 'SQUARE (8)', value: new EightDirectionSquareTopology() },
            { key: 'HEXAGONAL', value: new HexagonalTopology() },
            { key: 'TRIANGULAR', value: new TriangularTopology() },
        ]);

    public static get(topologyId: TopologyID): Topology<Direction> {
        return TopologyMap.topologyMap.get(topologyId).get();
    }

}
