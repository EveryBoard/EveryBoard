import { Comparable } from '@everyboard/lib';

import { Coord } from './Coord';
import { HexagonalGameState } from './state/HexagonalGameState';

export abstract class HexaOrientation {
    public readonly startAngle: number;
    public readonly conversionMatrix: [number, number, number, number];
    public readonly inverseConversionMatrix: [number, number, number, number];
}

export class PointyHexaOrientation extends HexaOrientation {
    public static INSTANCE: HexaOrientation = new PointyHexaOrientation();
    public override readonly startAngle: number = 0.5;
    public override readonly conversionMatrix: [number, number, number, number] =
        [Math.sqrt(3), Math.sqrt(3)/2, 0, 3/2];
    public override readonly inverseConversionMatrix: [number, number, number, number] =
        [Math.sqrt(3)/3, -1/3, 0, 2/3];
    private constructor() {
        super();
    }
}

export class FlatHexaOrientation extends HexaOrientation {

    public static INSTANCE: FlatHexaOrientation = new FlatHexaOrientation();

    public override readonly startAngle: number = 0;

    public override readonly conversionMatrix: [number, number, number, number] =
        [3/2, 0, Math.sqrt(3) / 2, Math.sqrt(3)];

    public override readonly inverseConversionMatrix: [number, number, number, number] =
        [2/3, 0, -1/3, Math.sqrt(3)/3];

    private constructor() {
        super();
    }

    public isOnBorder<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
        coord: Coord,
    ): boolean {
        return this.isOnTopRightBorder(state, coord) ||
            this.isOnRightBorder(state, coord) ||
            this.isOnBottomRightBorder(state, coord) ||
            this.isOnBottomLeftBorder(state, coord) ||
            this.isOnLeftBorder(state, coord) ||
            this.isOnTopLeftBorder(state, coord);
    }

    public isOnTopRightBorder<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        _: S,
        coord: Coord,
    ): boolean {
        return coord.y === 0;
    }

    public isOnRightBorder<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
        coord: Coord,
    ): boolean {
        return coord.x === state.width-1;
    }

    public isOnLeftBorder<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        _: S,
        coord: Coord,
    ): boolean {
        return coord.x === 0;
    }

    public isOnBottomLeftBorder<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
        coord: Coord,
    ): boolean {
        return coord.y === state.height-1;
    }

    public isOnTopLeftBorder<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
        coord: Coord,
    ): boolean {
        if (state.excludedSpaces[coord.y] != null) {
            return coord.x === state.excludedSpaces[coord.y];
        } else if (coord.y === state.excludedSpaces.length) {
            return coord.x === 0;
        } else {
            return false;
        }
    }

    public isOnBottomRightBorder<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
        coord: Coord,
    ): boolean {
        if (state.excludedSpaces[state.height-1 - coord.y] != null) {
            return state.width-1 - coord.x === state.excludedSpaces[state.height-1 - coord.y];
        } else if (state.height-1 - coord.y === state.excludedSpaces.length) {
            return coord.x === state.width-1;
        } else {
            return false;
        }
    }

    public getAllBorders<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
    ): Coord[] {
        const coords: Coord[] = [];
        state.forEachCoord((coord: Coord, _content: T) => {
            if (this.isOnBorder(state, coord)) {
                coords.push(coord);
            }
        });
        return coords;
    }

    public isTopCorner<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
        coord: Coord,
    ): boolean {
        return this.isOnTopLeftBorder(state, coord) && this.isOnTopRightBorder(state, coord);
    }

    public isTopLeftCorner<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
        coord: Coord,
    ): boolean {
        return this.isOnTopLeftBorder(state, coord) && this.isOnLeftBorder(state, coord);
    }

    public isTopRightCorner<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
        coord: Coord,
    ): boolean {
        return this.isOnTopRightBorder(state, coord) && this.isOnRightBorder(state, coord);
    }

    public isBottomCorner<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
        coord: Coord,
    ): boolean {
        return this.isOnBottomLeftBorder(state, coord) && this.isOnBottomRightBorder(state, coord);
    }

    public isBottomLeftCorner<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
        coord: Coord,
    ): boolean {
        return this.isOnBottomLeftBorder(state, coord) && this.isOnLeftBorder(state, coord);
    }

    public isBottomRightCorner<T extends NonNullable<Comparable>, S extends HexagonalGameState<T, S>>(
        state: S,
        coord: Coord,
    ): boolean {
        return this.isOnBottomRightBorder(state, coord) && this.isOnRightBorder(state, coord);
    }

}
