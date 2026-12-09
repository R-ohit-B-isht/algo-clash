# Algo Clash

A mobile app that teaches data structures, algorithms, SQL and system design in short interactive lessons. Content comes from [dsa-study-desk](https://github.com/R-ohit-B-isht/dsa-study-desk).

- **Learn**: 41 worlds in five tracks (Python, Algorithms, Systems, SQL, Maths), 533 nodes. Each node is an animated chapter with questions built from its own steps, a problem you assemble and run against the real tests in Python, a why ladder, or a world boss exam that unlocks the next world. Stars per node, daily mix, weekly league, streak freeze.
- **Duel**: boss fights where every move is a real question.
- **Review**: missed questions come back until answered correctly, plus flashcards.
- **Progress**: mastery by area and daily goals.
- **Library**: every problem, lesson, topic and chapter, searchable.

## Run

```
python3 -m http.server 8090
```

## Android

```
bash android/build-apk.sh
```

## Design

Light and dark themes, one accent colour, Figtree + JetBrains Mono. Tokens and components live in `game/game.css`; the shared lesson/quiz/celebration screens are in `game/ui.js`. Mascots were generated with the Screenroom mascot studio.
