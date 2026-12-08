# Adding a game to Uzio

1. Put your game's HTML file in this folder (e.g. `my-game.html`).
2. In your game, add `<script src="uzio-game-sdk.js"></script>` and call
   `UzioGame.finish(score)` when a round ends (optionally `UzioGame.onRestart(startFn)` for "Play again").
3. Add one entry to the `GAMES` list at the top of `../uzio-games.js`:
   `{ id:'my-game', name:'My Game', icon:'🚀', color:'var(--blue)', desc:'…', time:'2 min', tag:'+ Coins',
      url:'games/my-game.html', rate:1, max:100, dailyCap:300, xp:20 }`

coins per round = min(max, score x rate) (+10 for a new best), never more than dailyCap per day.
Everything is stored in the browser (localStorage key `uzio-wallet`).
