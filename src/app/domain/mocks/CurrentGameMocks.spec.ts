import { CurrentGame } from '../User';
import { UserMocks } from '../UserMocks.spec';

export class CurrentGameMocks {

    public static readonly CREATOR_WITHOUT_OPPONENT: CurrentGame = {
        id: 'configRoomId',
        gameName: 'P4',
        creator: { user: UserMocks.CREATOR_MINIMAL_USER, elo: 0, botIdentifier: null },
        opponent: null,
        role: 'Creator',
    };
    public static readonly CREATOR_WITH_OPPONENT: CurrentGame = {
        id: 'configRoomId',
        creator: { user: UserMocks.CREATOR_MINIMAL_USER, elo: 0, botIdentifier: null },
        opponent: { user: UserMocks.CANDIDATE_MINIMAL_USER, elo: 0, botIdentifier: null },
        gameName: 'P4',
        role: 'Creator',
    };
    public static readonly CREATOR_GONE_PLAYER: CurrentGame = {
        id: 'configRoomId',
        role: 'Player',
        gameName: 'P4',
        creator: { user: UserMocks.CREATOR_MINIMAL_USER, elo: 0, botIdentifier: null },
        opponent: { user: UserMocks.OPPONENT_MINIMAL_USER, elo: 0, botIdentifier: null },
    };
    public static readonly CANDIDATE: CurrentGame = {
        id: 'configRoomId',
        creator: { user: UserMocks.CREATOR_MINIMAL_USER, elo: 0, botIdentifier: null },
        opponent: null,
        gameName: 'P4',
        role: 'Candidate',
    };
    public static readonly OTHER_CANDIDATE: CurrentGame = {
        id: 'other-config-room-id',
        creator: { user: UserMocks.CREATOR_MINIMAL_USER, elo: 0, botIdentifier: null },
        opponent: null,
        gameName: 'P4',
        role: 'Candidate',
    };
    public static readonly OBSERVER: CurrentGame = {
        id: 'configRoomId',
        creator: { user: UserMocks.CREATOR_MINIMAL_USER, elo: 0, botIdentifier: null },
        opponent: { user: UserMocks.CANDIDATE_MINIMAL_USER, elo: 0, botIdentifier: null },
        gameName: 'Epaminondas',
        role: 'Observer',
    };
    public static readonly OTHER_OBSERVER: CurrentGame = {
        id: 'other-config-room-id',
        creator: { user: UserMocks.CREATOR_MINIMAL_USER, elo: 0, botIdentifier: null },
        opponent: { user: UserMocks.CANDIDATE_MINIMAL_USER, elo: 0, botIdentifier: null },
        gameName: 'Epaminondas',
        role: 'Observer',
    };
    public static readonly CHOSEN_OPPONENT: CurrentGame = {
        id: 'configRoomId',
        creator: { user: UserMocks.CREATOR_MINIMAL_USER, elo: 0, botIdentifier: null },
        opponent: { user: UserMocks.CREATOR_MINIMAL_USER, elo: 0, botIdentifier: null },
        gameName: 'P4',
        role: 'ChosenOpponent',
    };
}
