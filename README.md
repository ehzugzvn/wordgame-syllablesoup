# 🥣 Syllable Soup

Stir whole syllable chunks into real words before the soup goes cold.

The pot holds 18 chunks — click them in order to drop them into your bowl,
then **SERVE**. Real words score (longer = more, three chunks = ×2, golden
chunks double again); a non-word splashes back and costs 5 seconds. You never
type letters: the twist is cooking with whole syllables, so `but` + `ter` +
`fly` becomes a butterfly. 90 seconds, streak bonuses, **STIR** for a fresh pot.

- 200+ real words pre-split into chunks in `game/src/data.js`
- The pot always contains complete target words, so a serve is always possible
- Final score, chef rank, and a list of everything you served

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```sh
python3 -m http.server -d game 8000
# open http://localhost:8000
```

Click chunks to pick them; Enter serves; Backspace takes a chunk back.

## Layout

- `game/index.html` — the kitchen page
- `game/src/data.js` — curated chunk-split word list
- `game/src/game.js` — pot, bowl, timer, scoring
- `game/src/style.css` — soup-pot styling
- `main.ts` — hand-in: copies `game/` + `screenshots/` out, writes `dossier.json`
- `screenshots/` — real renders of the game (cover first)

MIT licensed. Built for the make.fun word-game bounty:
https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
