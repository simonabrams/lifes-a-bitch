// One entry per use of the phrase.
//   open / end : display lines. Each array item is one full-width row of type.
//   ending     : how the branching sentence reads.
//   verified   : false until the wording is checked against a lyric source.
//   fx         : which type treatment in scenes.js to use.
//   colors     : four background colours, dark to light. ink: type colour.
//   ribs       : [count, strength, angle] of the ribbed glass.
export const songs = [
  {
    id: 'nas-az-1994', title: "Life's a Bitch", artist: 'Nas feat. AZ', year: 1994, verified: false,
    open: ["LIFE'S", 'A BITCH'], end: ['AND THEN', 'YOU DIE'], ending: 'and then you die',
    fx: 'slam', ink: '#fff4e6', colors: ['#160605', '#8f1206', '#ff4a0a', '#ffb869'], ribs: [14, .5, 0]
  },
  {
    id: 'affirmative-action-1996', title: 'Affirmative Action', artist: 'Nas feat. AZ, Cormega & Foxy Brown', year: 1996, verified: false,
    open: ["LIFE'S", 'A BITCH'], end: ['BUT GOD FORBID', 'THE BITCH', 'DIVORCE ME'], ending: 'but God forbid the bitch divorce me',
    fx: 'split', ink: '#f1ffe0', colors: ['#010f0e', '#00504a', '#0fae72', '#a9e612'], ribs: [7, .9, 1.57]
  },
  {
    id: 'daylight-2001', title: 'Daylight', artist: 'Aesop Rock', year: 2001, verified: false,
    open: ["LIFE'S NOT", 'A BITCH'], end: ['LIFE IS A', 'BEAUTIFUL', 'WOMAN'], ending: 'not. Life is a beautiful woman',
    fx: 'bloom', ink: '#16110f', colors: ['#ff8a5c', '#ffc93d', '#9fd8ff', '#fff6dc'], ribs: [3, .25, .5]
  },
  {
    id: '6-foot-7-foot-2010', title: '6 Foot 7 Foot', artist: 'Lil Wayne feat. Cory Gunz', year: 2010, verified: false,
    open: ['LIFE IS', 'A BITCH'], end: ['AND DEATH', 'IS HER', 'SISTER'], ending: 'and death is her sister',
    fx: 'echo', ink: '#ffffff', colors: ['#14000c', '#c4003f', '#ff1f57', '#ff7f8a'], ribs: [26, .8, .78]
  },
  {
    // Samples the 1994 record rather than writing a new line, so the ending is ours, not a quote.
    id: 'ysiv-2018', title: 'YSIV', artist: 'Logic', year: 2018, verified: true, sample: true,
    open: ["LIFE'S", 'A BITCH'], end: ['LOOP IT', 'BACK TO', '1994'], ending: '(samples it, back to 1994)',
    fx: 'loop', ink: '#f2f6ff', colors: ['#020a2e', '#0b3bff', '#19c8ff', '#ff7a3d'], ribs: [18, 1, 0]
  }
]
