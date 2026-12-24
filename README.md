# Life's a Bitch

A kinetic type supercut of one phrase across hip-hop, and the many ways songs finish it.

    npm install
    npm run dev            # local site
    npm run build          # static site in dist/
    npm run build:preview  # one self-contained HTML file in dist-preview/

- `src/songs.js`: the songs, lines, colours and type treatment. Check wording before setting `verified: true`.
- `src/scenes.js`: the type animations. `src/type.js` fits each row to the screen.
- `src/background.js`: the blurred ribbed-glass shader.
- `src/beat.js`: a synthesised placeholder beat (no record audio is used).
- `src/tree.js`: the branching sentence.
