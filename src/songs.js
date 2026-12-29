// One entry per use of the phrase.
//   open / end : display lines. Each array item is one full-width row of type.
//   ending     : how the branching sentence reads.
//   verified   : wording checked against LRCLIB's synced lyrics.
//   clip       : YouTube upload, and the second the line starts. Times come from the
//                album version, so nudge `at` by ear if an upload runs differently.
//   cues       : when each row of open / end is said, in seconds after clip.at.
//                Set them by ear at #sync on the running site.
//   fx         : which type treatment in scenes.js to use.
//   colors     : four background colours, dark to light. ink: type colour.
//   ribs       : [count, strength, angle] of the ribbed glass.
export const songs = [
  {
    id: 'nas-az-1994', title: "Life's a Bitch", artist: 'Nas feat. AZ', year: 1994, verified: true,
    open: ["LIFE'S", 'A BITCH'], end: ['AND THEN', 'YOU DIE'], ending: 'and then you die',
    clip: { id: 'AxKleuLBRcw', at: 63.9 },
    cues: { open: [.03, .4], end: [.97, 1.44] },
    fx: 'slam', ink: '#fff4e6', colors: ['#160605', '#8f1206', '#ff4a0a', '#ffb869'], ribs: [14, .5, 0]
  },
  {
    id: 'affirmative-action-1996', title: 'Affirmative Action', artist: 'Nas feat. AZ, Cormega & Foxy Brown', year: 1996, verified: true,
    open: ["LIFE'S", 'A BITCH'], end: ['BUT GOD FORBID', 'THE BITCH', 'DIVORCE ME'], ending: 'but God forbid the bitch divorce me',
    clip: { id: 'bSEKC0tbB34', at: 142.9 },
    cues: { open: [.18, .58], end: [1.18, 1.68, 1.92] },
    fx: 'split', ink: '#f1ffe0', colors: ['#010f0e', '#00504a', '#0fae72', '#a9e612'], ribs: [7, .9, 1.57]
  },
  {
    id: 'daylight-2001', title: 'Daylight', artist: 'Aesop Rock', year: 2001, verified: true,
    open: ["LIFE'S NOT", 'A BITCH'], end: ['LIFE IS A', 'BEAUTIFUL', 'WOMAN'], ending: 'not. Life is a beautiful woman',
    clip: { id: 'tKGPDpWKCyc', at: 163.2 },
    cues: { open: [.2, .86], end: [1.61, 1.98, 2.31] },
    fx: 'bloom', ink: '#16110f', colors: ['#ff8a5c', '#ffc93d', '#9fd8ff', '#fff6dc'], ribs: [3, .25, .5]
  },
  {
    id: '6-foot-7-foot-2010', title: '6 Foot 7 Foot', artist: 'Lil Wayne feat. Cory Gunz', year: 2010, verified: true,
    open: ['LIFE IS', 'THE BITCH'], end: ['AND DEATH', 'IS HER', 'SISTER'], ending: 'and death is her sister',
    clip: { id: 'c7tOAGY59uQ', at: 41.9 },
    cues: { open: [.25, .67], end: [1.24, 1.63, 1.99] },
    fx: 'echo', ink: '#ffffff', colors: ['#14000c', '#c4003f', '#ff1f57', '#ff7f8a'], ribs: [26, .8, .78]
  },
  {
    // Repeats the 1994 hook, so AGAIN is ours, not part of the quote.
    id: 'ysiv-2018', title: 'YSIV', artist: 'Logic', year: 2018, verified: true, repeat: true,
    open: ["LIFE'S", 'A BITCH'], end: ['AND THEN', 'YOU DIE', 'AGAIN'], ending: 'and then you die (again)',
    clip: { id: 'SfK549sa8VE', at: 68.5 },
    cues: { open: [.36, .75], end: [1.36, 1.63, 2.23] },
    fx: 'loop', ink: '#f2f6ff', colors: ['#020a2e', '#0b3bff', '#19c8ff', '#ff7a3d'], ribs: [18, 1, 0]
  }
]
