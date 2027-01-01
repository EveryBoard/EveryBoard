# Implementation steps
To create a new game named `foo`:

  - Create the directory `src/app/games/foo/`
  - Copy the files from this directory into `src/app/games/foo/`, renaming them accordingly. For example, `NewGameMove.ts` becomes `FooMove.ts`.
  - Rename the classes accordingly.
  - Implement the game (see [recommended order](#recommended-order-of-definition) below)
    while at the same time developing tests for it.
    The source files in this directory should contain enough documentation to implement most games.
  - Copy `src/app/games/new-game/NewGameDefinition.ts` to `src/app/games/foo/FooDefinition.ts` and adapt the component, tutorial and rules.
  - Register `'Foo'` in `GameInfo.fillAllGames()` with `lazy(() => import('../../../games/foo/FooDefinition'))`. Remove the template registration, preload and `getAllGames` spy from the copied component test.
  - For each method in the game component that can be activated by user interaction, they should check that the current player is allowed to interact with the component by calling `this.canUserPlay(id)` where `id` is the id of the HTML element that was interacted with. This method returns a `MGPValidation` that should be passed to `cancelMove` in case of failure.
  - List these interaction methods in `GameComponent.spec.ts`, in the test called `clicks method should fail when an observer clicks`.
  
It is recommended to look at existing game's implementation for more details.

# Recommended order of definition
Recommended order to define your game:

  - Move
  - State
  - Rules
  - Component
  - Tutorial
  - Optional: minimax(es)
