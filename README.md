# Life's a Bitch

A kinetic type supercut of one phrase across hip-hop, and the many ways songs finish it.

    npm install
    npm run dev            # local site
    npm run build          # static site in dist/
    npm run build:preview  # one self-contained HTML file in dist-preview/

- `src/songs.js`: the songs, lines, colours and type treatment. `clip` is the upload and start time.
- `src/scenes.js`: the type animations. `src/type.js` fits each row to the screen.
- `src/background.js`: the blurred ribbed-glass shader. Covers (YouTube thumbnails, loaded at runtime) form the intro wall and sit behind each cut; `art` in `songs.js` overrides one.
- `src/beat.js`: a synthesised placeholder beat for when a record cannot load at all.
- `src/records.js`: plays each moment through a visible YouTube player.
- `src/sync.js`: open the site at `#sync` to set word timings by tapping along, then paste them into `cues`. Songs marked `draft` only appear there, until their line is found.
- `src/tree.js`: the branching sentence. Songs with the same `ending` share a branch.
- `src/family.js`: the 3D family tree. `src/links.js` holds the extra records and the sourced links between them.
