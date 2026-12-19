import { MGPOptional, Set } from '@everyboard/lib';

import { Coord } from '../Coord';
import { Direction } from '../direction/Direction';
import { Topology } from '../topology/Topology';

import { BoardShape } from './BoardShape';


export abstract class TopologicBoardShape<D extends Direction> implements BoardShape<D> {

    public constructor(private readonly topology: Topology<D>) { }

    public getTopology(): Topology<D> {
        return this.topology;
    }

    public abstract getCenters(): Coord[];

    public abstract getAllCoords(): Coord[];

    public abstract isOnBoard(coord: Coord): boolean;

    public abstract isNotOnBoard(coord: Coord): boolean;

    public abstract getNextCoord(coord: Coord, direction: D, distance: number): MGPOptional<Coord>;

    public getNeighbors(coord: Coord): Set<Coord> {
        return this
            .getTopology() // TODO: test and check if getBoardShape is better
            .getNeighbors(coord)
            .filter((c: Coord) => {
                return this.isOnBoard(c);
            });
    }

}
