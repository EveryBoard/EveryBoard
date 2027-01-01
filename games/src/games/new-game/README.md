# Implementation steps
To create a new game named `foo`:

  - Copy this directory to `games/src/games/foo/`, `games/src/public/new-game.ts` to `games/src/public/foo.ts`, and `src/app/games/new-game/` to `src/app/games/foo/`.
  - Rename files, classes and imports accordingly. For example, `NewGameMove.ts` becomes `FooMove.ts`. Use `super('Foo')` in the component.
  - Implement the game (see [recommended order](#recommended-order-of-definition) below)
    while at the same time developing tests for it.
    The source files in this directory should contain enough documentation to implement most games.
  - Keep the component, rules and tutorial in `FooDefinition.ts`. Add the description to `GameDescription.ts` and register the game in [GameInfo.fillAllGames()](../../../../src/app/components/normal-component/pick-game/GameInfo.ts) with a dynamic import:
    ```ts
    new GameInfo($localize`Foo`, 'Foo', lazy(() => import('../../../games/foo/FooDefinition')), new Date('2026-01-01'), GameDescription.FOO()),
    ```
  - Remove the template registration, preload and `getAllGames` spy from the copied component test. Add `Foo` and `FooComponent` to `game-resolution.spec.ts`.
  - For each method in the game component that can be activated by user interaction, they should check that the current player is allowed to interact with the component by calling `this.canUserPlay(id)` where `id` is the id of the HTML element that was interacted with. This method returns a `MGPValidation` that should be passed to `cancelMove` in case of failure.
  - List these interaction methods in `clickableMethods.spec.ts` for the observer tests.

It is recommended to look at existing game's implementation for more details.

# Recommended order of definition
Recommended order to define your game:

  - Move
  - State
  - Rules
  - Component
  - Tutorial
  - Optional: minimax(es)
