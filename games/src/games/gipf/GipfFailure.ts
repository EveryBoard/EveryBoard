import { GipfProjectFailure } from '../../jscaip/GipfProjectHelper';
import { Localized } from '../../utils/LocaleUtils';

export class GipfFailure {

    public static readonly CAPTURE_MUST_BE_ALIGNED: Localized = () => $localize`You can only capture when 4 or more of your pieces are aligned, and it is not the case.`;

    public static readonly INVALID_CAPTURED_PIECES: Localized = () => $localize`You must select a valid capture that contains 4 pieces or more.`;

    public static readonly MISSING_CAPTURES: Localized = GipfProjectFailure.MISSING_CAPTURES;

    public static readonly PLACEMENT_NOT_ON_BORDER: Localized = () => $localize`Pieces must be inserted in spaces on the edge of the board.`;

    public static readonly INVALID_PLACEMENT_DIRECTION: Localized = () => $localize`You must select a valid placement direction.`;

    public static readonly PLACEMENT_WITHOUT_DIRECTION: Localized = () => $localize`You must select a placement with a direction alongside the insertion space.`;

    public static readonly PLACEMENT_ON_COMPLETE_LINE: Localized = () => $localize`You cannot place a piece on a complete line.`;

    public static readonly AMBIGUOUS_CAPTURE_COORD: Localized = GipfProjectFailure.AMBIGUOUS_CAPTURE_COORD;

    public static readonly NO_DIRECTIONS_AVAILABLE: Localized = () => $localize`You cannot insert a piece here, as all lines are full. Select another space.`;
}
