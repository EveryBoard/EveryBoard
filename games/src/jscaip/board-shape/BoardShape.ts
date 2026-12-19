import { MGPOptional, Set } from '@everyboard/lib';

import { Coord } from '../Coord';
import { Direction } from '../direction/Direction';

export interface BoardShape<D extends Direction> {

    getCenters(): Coord[];

    getAllCoords(): Coord[];

    isOnBoard(coord: Coord): boolean;

    isNotOnBoard(coord: Coord): boolean;

    getNextCoord(coord: Coord, direction: D, distance: number): MGPOptional<Coord>;

    getNeighbors(coord: Coord): Set<Coord>;
}

