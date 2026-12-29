/* eslint-disable max-lines-per-function */
import { Coord } from '@everyboard/games';

import { Orthogonal } from '../../../../../games/src';

import { Arrow } from './Arrow';

describe('Arrow', () => {

    describe('generic tests', () => {

        it('should initialize the arrow properties', () => {
            // Given a start coordinate, a landing coordinate, a direction and a getCenterAt function
            const start: Coord = new Coord(0, 0);
            const landing: Coord = new Coord(2, 2);
            const dir: Orthogonal = Orthogonal.LEFT;
            const getCenterAt: (c: Coord) => Coord = (c: Coord): Coord => new Coord(c.x + 0.5, c.y + 0.5);

            // When an Arrow is instantiated
            const arrow: Arrow<Orthogonal> = new Arrow(start, landing, dir, getCenterAt);

            // Then the transformation, startCenter and landingCenter should be correctly initialized
            expect(arrow.start).toBe(start);
            expect(arrow.landing).toBe(landing);
            expect(arrow.dir).toBe(dir);
            expect(arrow.startCenter).toEqual(new Coord(0.5, 0.5));
            expect(arrow.landingCenter).toEqual(new Coord(2.5, 2.5));
        });

        it('should correctly initialize the transformation', () => {
            // Given a landing coordinate and a direction
            const start: Coord = new Coord(0, 0);
            const landing: Coord = new Coord(2, 3);
            const dir: Orthogonal = Orthogonal.RIGHT;
            const getCenterAt: (c: Coord) => Coord = (c: Coord): Coord => new Coord(c.x + 0.5, c.y + 0.5);


            // When an Arrow is instantiated
            const arrow: Arrow<Orthogonal> = new Arrow(start, landing, dir, getCenterAt);

            // Then the transformation should contain the correct rotation and translation
            const centerCoord: string = '2.5 3.5';
            const expectedAngle: number = dir.getAngle() + 150;

            expect(arrow.transformation).toBe(
                `rotate(${expectedAngle} ${centerCoord}) translate(${centerCoord})`,
            );
        });

    });

    describe('equals', () => {

        it('should return true when both arrows are equal', () => {
            // Given two arrows with the same start, landing and direction
            const getCenterAt: (c: Coord) => Coord = (c: Coord): Coord => new Coord(c.x + 0.5, c.y + 0.5);

            const arrow1: Arrow<Orthogonal> = new Arrow(
                new Coord(0, 0),
                new Coord(2, 2),
                Orthogonal.RIGHT,
                getCenterAt,
            );

            const arrow2: Arrow<Orthogonal> = new Arrow(
                new Coord(0, 0),
                new Coord(2, 2),
                Orthogonal.RIGHT,
                getCenterAt,
            );

            // When equals is called

            // Then it should return true
            expect(arrow1.equals(arrow2)).toBe(true);
        });

        it('should return false when start coordinates are different', () => {
            // Given two arrows with different start coordinates
            const getCenterAt: (c: Coord) => Coord = (c: Coord): Coord => c;

            const arrow1: Arrow<Orthogonal> = new Arrow(
                new Coord(0, 0),
                new Coord(2, 2),
                Orthogonal.RIGHT,
                getCenterAt,
            );

            const arrow2: Arrow<Orthogonal> = new Arrow(
                new Coord(1, 0),
                new Coord(2, 2),
                Orthogonal.RIGHT,
                getCenterAt,
            );

            // When equals is called
            // Then it should return false
            expect(arrow1.equals(arrow2)).toBe(false);
        });

        it('should return false when landing coordinates are different', () => {
            // Given two arrows with different landing coordinates
            const getCenterAt: (c: Coord) => Coord = (c: Coord): Coord => c;

            const arrow1: Arrow<Orthogonal> = new Arrow(
                new Coord(0, 0),
                new Coord(2, 2),
                Orthogonal.RIGHT,
                getCenterAt,
            );

            const arrow2: Arrow<Orthogonal> = new Arrow(
                new Coord(0, 0),
                new Coord(3, 2),
                Orthogonal.RIGHT,
                getCenterAt,
            );

            // When equals is called
            // Then it should return false
            expect(arrow1.equals(arrow2)).toBe(false);
        });

        it('should return false when directions are different', () => {
            // Given two arrows with different directions
            const getCenterAt: (c: Coord) => Coord = (c: Coord): Coord => c;

            const arrow1: Arrow<Orthogonal> = new Arrow(
                new Coord(0, 0),
                new Coord(2, 2),
                Orthogonal.RIGHT,
                getCenterAt,
            );

            const arrow2: Arrow<Orthogonal> = new Arrow(
                new Coord(0, 0),
                new Coord(2, 2),
                Orthogonal.LEFT,
                getCenterAt,
            );

            // When equals is called
            // Then it should return false
            expect(arrow1.equals(arrow2)).toBe(false);
        });

    });
});
