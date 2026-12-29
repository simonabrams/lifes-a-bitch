// One entry per use of the phrase.
//   open / end : display lines. Each array item is one full-width row of type.
//   ending     : how the branching sentence reads.
//   verified   : wording checked against LRCLIB's synced lyrics.
//   clip       : YouTube upload, and the second the line starts. Times come from the
//                album version, so nudge `at` by ear if an upload runs differently.
//   cues       : when each row of open / end is said, in seconds after clip.at.
//                Set them by ear at #sync on the running site.
//   draft      : the line is real but its place in the record is not known yet, so it
//                stays out of the cut. Find it at #sync, set `at` and `cues`, drop the flag.
//   fx         : which type treatment in scenes.js to use.
//   colors     : four background colours, dark to light. ink: type colour.
//   ribs       : [count, strength, angle] of the ribbed glass.
const list = [
  {
    id: "comin-to-getcha-1993", title: "Comin' to Getcha", artist: "Boss", year: 1993, verified: true, draft: true,
    open: ["LIFE'S ALREADY", "A BITCH"], end: ["WITHOUT", "ME IN IT"], ending: "without me in it",
    clip: { id: 'mjmtcoLJTGc', at: 140 }, // a guess: no timed lyrics exist
    cues: { open: [0.1, 0.7], end: [1.2, 1.6] }, // estimated: set by ear at #sync
    fx: 'slam', ink: '#ffeef2', colors: ['#0d0208', '#5a0a2e', '#e01b5d', '#ffb38a'], ribs: [11, .8, .2]
  },
  {
    id: 'nas-az-1994', title: "Life's a Bitch", artist: 'Nas feat. AZ', year: 1994, verified: true,
    open: ["LIFE'S", 'A BITCH'], end: ['AND THEN', 'YOU DIE'], ending: 'and then you die',
    clip: { id: 'AxKleuLBRcw', at: 63.9 },
    cues: { open: [.03, .4], end: [.97, 1.44] },
    fx: 'slam', ink: '#fff4e6', colors: ['#160605', '#8f1206', '#ff4a0a', '#ffb869'], ribs: [14, .5, 0]
  },
  {
    id: 'dirty-south-1995', title: "Dirty South", artist: "Goodie Mob feat. Big Boi", year: 1995, verified: true,
    open: ["LIFE'S", "A BITCH"], end: ["THEN YOU", "FIGURE", "OUT"], ending: "then you figure out",
    clip: { id: '8DaFbTgoIbw', at: 68.0 },
    cues: { open: [0.1, 0.45], end: [0.95, 1.3, 1.65] }, // estimated: set by ear at #sync
    fx: 'drop', ink: '#fff3d6', colors: ['#1c0a02', '#a63a0a', '#e8871e', '#ffe08a'], ribs: [9, .7, 1.2]
  },
  {
    id: 'affirmative-action-1996', title: 'Affirmative Action', artist: 'Nas feat. AZ, Cormega & Foxy Brown', year: 1996, verified: true,
    open: ["LIFE'S", 'A BITCH'], end: ['BUT GOD FORBID', 'THE BITCH', 'DIVORCE ME'], ending: 'but God forbid the bitch divorce me',
    clip: { id: 'bSEKC0tbB34', at: 142.9 },
    cues: { open: [.18, .58], end: [1.18, 1.68, 1.92] },
    fx: 'split', ink: '#f1ffe0', colors: ['#010f0e', '#00504a', '#0fae72', '#a9e612'], ribs: [7, .9, 1.57]
  },
  {
    id: "unladylike-1997", title: "Unladylike", artist: "Mia X", year: 1997, verified: true, draft: true,
    open: ["LIFE'S", "A BITCH"], end: ["AND SHE HAPPENS", "TO BE DOWN", "WITH NO LIMIT"], ending: "and she happens to be down with No Limit",
    clip: { id: '1_Q9GpcJkDU', at: 215 }, // a guess: no timed lyrics exist
    cues: { open: [0.1, 0.45], end: [1, 1.6, 2.1] }, // estimated: set by ear at #sync
    fx: 'stretch', ink: '#fff7dc', colors: ['#07130a', '#1f4d1c', '#5fa01f', '#f3d54a'], ribs: [8, .7, .9]
  },
  {
    id: "best-of-things-2000", title: "Best of Things", artist: "Xzibit", year: 2000, verified: true,
    open: ["LIFE'S", "A BITCH"], end: ["SHE AIN'T", "FUCKIN'", "FOR FREE"], ending: "she ain't fuckin' for free",
    clip: { id: 'noPsghYC7AE', at: 68.2 },
    cues: { open: [0.1, 0.45], end: [0.95, 1.3, 1.65] }, // estimated: set by ear at #sync
    fx: 'echo', ink: '#f2f0ff', colors: ['#0a0618', '#33227a', '#6d5bd6', '#c8d4ff'], ribs: [20, .7, .3]
  },
  {
    id: 'daylight-2001', title: 'Daylight', artist: 'Aesop Rock', year: 2001, verified: true,
    open: ["LIFE'S NOT", 'A BITCH'], end: ['LIFE IS A', 'BEAUTIFUL', 'WOMAN'], ending: 'not. Life is a beautiful woman',
    clip: { id: 'tKGPDpWKCyc', at: 163.2 },
    cues: { open: [.2, .86], end: [1.61, 1.98, 2.31] },
    fx: 'bloom', ink: '#16110f', colors: ['#ff8a5c', '#ffc93d', '#9fd8ff', '#fff6dc'], ribs: [3, .25, .5]
  },
  {
    id: 'night-light-2002', title: "Night Light", artist: "Aesop Rock", year: 2002, verified: true,
    open: ["LIFE'S NOT", "A BITCH"], end: ["LIFE IS A", "BIATCH"], ending: "not. Life is a biatch",
    clip: { id: 'CQXGKiCSsvo', at: 157.9 },
    cues: { open: [0.15, 0.6], end: [1.1, 1.45] }, // estimated: set by ear at #sync
    fx: 'bloom', ink: '#e9f3ff', colors: ['#03060f', '#10294a', '#2f6d8f', '#c9f2ff'], ribs: [3, .25, 2.6]
  },
  {
    id: 'hopeless-2004', title: "Hopeless", artist: "Ludacris feat. Trick Daddy", year: 2004, verified: true,
    open: ["LIFE'S", "A BITCH"], end: ["AND I CAN'T", "CONTROL", "HER"], ending: "and I can't control her",
    clip: { id: 'V6Hc6Q45gqk', at: 199.7 },
    cues: { open: [0.1, 0.45], end: [0.95, 1.35, 1.75] }, // estimated: set by ear at #sync
    fx: 'loose', ink: '#fff6f0', colors: ['#1a0208', '#8c0f1f', '#ff3b1f', '#ffc23d'], ribs: [22, .9, .4]
  },
  {
    id: 'times-up-2004', title: "Time's Up", artist: "Jadakiss feat. Nate Dogg", year: 2004, verified: true,
    open: ["LIFE'S", "A BITCH"], end: ["LIKE THE", "MOTHER", "FROM BLOW"], ending: "like the mother from Blow",
    clip: { id: 'pk49CyhCTzA', at: 141.0 },
    cues: { open: [0.1, 0.45], end: [0.9, 1.25, 1.65] }, // estimated: set by ear at #sync
    fx: 'echo', ink: '#f7f7f2', colors: ['#0b0c0e', '#3d4248', '#8d979c', '#eef2f0'], ribs: [12, .8, 1.57]
  },
  {
    id: 'maybach-music-2008', title: "Maybach Music", artist: "Rick Ross feat. Jay-Z", year: 2008, verified: true,
    open: ["LIFE'S", "A BITCH"], end: ["SO THE", "WHOLE WORLD", "IS MINE"], ending: "so the whole world is mine",
    clip: { id: 'anhPxzESZ7Y', at: 101.8 },
    cues: { open: [0.15, 0.55], end: [1.2, 1.55, 2.1] }, // estimated: set by ear at #sync
    fx: 'stretch', ink: '#fff8e2', colors: ['#0a0a06', '#4b3a10', '#c08a1e', '#fff0b0'], ribs: [16, .6, 0]
  },
  {
    id: '6-foot-7-foot-2010', title: '6 Foot 7 Foot', artist: 'Lil Wayne feat. Cory Gunz', year: 2010, verified: true,
    open: ['LIFE IS', 'THE BITCH'], end: ['AND DEATH', 'IS HER', 'SISTER'], ending: 'and death is her sister',
    clip: { id: 'c7tOAGY59uQ', at: 41.9 },
    cues: { open: [.25, .67], end: [1.24, 1.63, 1.99] },
    fx: 'echo', ink: '#ffffff', colors: ['#14000c', '#c4003f', '#ff1f57', '#ff7f8a'], ribs: [26, .8, .78]
  },
  {
    id: 'farewell-2010', title: "Farewell", artist: "J. Cole", year: 2010, verified: true,
    open: ["LIFE'S", "A BITCH"], end: ["WELL I'M", "GON' MARRY", "THAT ASS"], ending: "well I'm gon' marry that ass",
    clip: { id: 'hk1g4Bhv2ok', at: 135.4 },
    cues: { open: [0.1, 0.4], end: [0.8, 1.1, 1.5] }, // estimated: set by ear at #sync
    fx: 'join', ink: '#2a0a14', colors: ['#f7a8b8', '#ffd9c7', '#fff1ea', '#ff6f91'], ribs: [5, .4, .8]
  },
  {
    id: 'i-do-2011', title: "I Do", artist: "Jeezy feat. Jay-Z & André 3000", year: 2011, verified: true,
    open: ["LIFE'S", "A BITCH"], end: ["BUT SHE'S THE", "ONLY LOVE", "THAT I KNOW"], ending: "but she's the only love that I know",
    clip: { id: 'J9uA-CigOGo', at: 135.8 },
    cues: { open: [0.1, 0.4], end: [0.8, 1.25, 1.65] }, // estimated: set by ear at #sync
    fx: 'bloom', ink: '#fff0ee', colors: ['#200006', '#7a0014', '#d4143a', '#ff9d8a'], ribs: [4, .5, 1.1]
  },
  {
    id: "fuck-your-ethnicity-2011", title: "Fuck Your Ethnicity", artist: "Kendrick Lamar", year: 2011, verified: true,
    open: ["LIFE'S", "A BITCH"], end: ["GET THE", "BEST OF HER"], ending: "get the best of her",
    clip: { id: 'HVulYPJOXHI', at: 194.1 },
    cues: { open: [0.1, 0.45], end: [1, 1.35] }, // estimated: set by ear at #sync
    fx: 'slam', ink: '#fff1e0', colors: ['#120804', '#5a2410', '#c2541c', '#f6b04a'], ribs: [6, .8, .1]
  },
  {
    id: "1-threw-8-2012", title: "1 Threw 8", artist: "Mac Miller", year: 2012, verified: true,
    open: ["LIFE A", "BITCH"], end: ["SOMETIMES", "YOU GOT TO", "REPRIMAND 'ER"], ending: "sometimes you got to reprimand 'er",
    clip: { id: 'SP4_yCAB_UA', at: 151.5 },
    cues: { open: [0.1, 0.35], end: [0.8, 1.25, 1.6] }, // estimated: set by ear at #sync
    fx: 'split', ink: '#f0fff9', colors: ['#03130f', '#0c4a45', '#25a08c', '#c4f5b0'], ribs: [13, .6, 1.4]
  },
  {
    id: "kush-coma-2013", title: "Kush Coma", artist: "Danny Brown feat. A$AP Rocky & Zelooperz", year: 2013, verified: true,
    open: ["LIFE'S", "A BITCH"], end: ["BUT SHE", "CHOSE", "ON HIM"], ending: "but she chose on him",
    clip: { id: 'Y6HDu7gD2N4', at: 116.9 },
    cues: { open: [0.1, 0.35], end: [0.7, 0.95, 1.2] }, // estimated: set by ear at #sync
    fx: 'join', ink: '#fbeeff', colors: ['#12021c', '#5a0f8a', '#c433d6', '#a8ff5c'], ribs: [17, .9, .7]
  },
  {
    id: 'gone-for-the-winter-2014', title: "Gone for the Winter", artist: "Fabolous feat. Velous", year: 2014, verified: true,
    open: ["LIFE IS", "A BITCH"], end: ["I KNEW RIGHT", "AFTER", "I MET HER"], ending: "I knew right after I met her",
    clip: { id: 'by9VbERHRbc', at: 127.2 },
    cues: { open: [0.15, 0.5], end: [1, 1.45, 1.8] }, // estimated: set by ear at #sync
    fx: 'slam', ink: '#0b1b2b', colors: ['#7fb6d6', '#c4e2ee', '#f4fbff', '#ff9f6b'], ribs: [24, .5, 1.3]
  },
  {
    id: 'ysiv-2018', title: 'YSIV', artist: 'Logic', year: 2018, verified: true,
    open: ["LIFE'S", 'A BITCH'], end: ['AND THEN', 'YOU DIE'], ending: 'and then you die',
    clip: { id: 'SfK549sa8VE', at: 68.5 },
    cues: { open: [.36, .75], end: [1.36, 1.63] },
    fx: 'loop', ink: '#f2f6ff', colors: ['#020a2e', '#0b3bff', '#19c8ff', '#ff7a3d'], ribs: [18, 1, 0]
  },
  {
    id: 'double-up-2018', title: "Double Up", artist: "Nipsey Hussle feat. Belly & Dom Kennedy", year: 2018, verified: true,
    open: ["LIFE IS", "A BITCH"], end: ["BUT", "SHE MINE"], ending: "but she mine",
    clip: { id: 'uP6fkha9TVQ', at: 224.8 },
    cues: { open: [0.1, 0.45], end: [0.95, 1.2] }, // estimated: set by ear at #sync
    fx: 'stretch', ink: '#f3f7ff', colors: ['#040b1f', '#12306e', '#2f7be0', '#e6d08a'], ribs: [10, .9, 1.57]
  },
  {
    id: "2020-vision-2020", title: "2020 Vision", artist: "Young M.A", year: 2020, verified: true,
    open: ["LIFE IS", "A BITCH"], end: ["LITTLE", "TRIFLIN'", "BITCH"], ending: "little triflin' bitch",
    clip: { id: 'SMVTYr_JWRs', at: 77.9 },
    cues: { open: [0.1, 0.5], end: [1.5, 1.8, 2.2] }, // estimated: set by ear at #sync
    fx: 'drop', ink: '#fff0ea', colors: ['#170303', '#7d0f0c', '#f0361f', '#ff9a3d'], ribs: [19, .8, 1.57]
  },
  {
    id: "tryna-smoke-2020", title: "Tryna Smoke", artist: "Jhené Aiko", year: 2020, verified: true,
    open: ["LIFE'S", "A BITCH"], end: ["BUT SHE COULD", "AT LEAST", "GIVE ME HEAD"], ending: "but she could at least give me head",
    clip: { id: 'mEiH7aAnUjs', at: 157.2 },
    cues: { open: [0.15, 0.5], end: [1, 1.5, 2] }, // estimated: set by ear at #sync
    fx: 'bloom', ink: '#10283a', colors: ['#7ed0c4', '#bfeedd', '#fdf6e3', '#ffb59c'], ribs: [3, .3, 1.9]
  },
  {
    id: "the-ground-below-2020", title: "The Ground Below", artist: "Run the Jewels", year: 2020, verified: true,
    open: ["LIFE A", "BITCH"], end: ["LEAVE YOU", "BATTERED", "AND BENT"], ending: "leave you battered and bent",
    clip: { id: 'mCQtCj39TN0', at: 138.6 },
    cues: { open: [0.05, 0.3], end: [0.7, 1.05, 1.5] }, // estimated: set by ear at #sync
    fx: 'loose', ink: '#fff', colors: ['#1a0014', '#a80a5b', '#ff2f92', '#ffc400'], ribs: [15, 1, .5]
  },
  {
    id: 'welcome-to-tha-carter-2025', title: "Welcome to Tha Carter", artist: "Lil Wayne", year: 2025, verified: true,
    open: ["LIFE A", "BITCH"], end: ["I'M 'BOUT TO", "MAKE HER", "YOUR EX"], ending: "I'm 'bout to make her your ex",
    clip: { id: 'pLUCNtzyFVw', at: 182.9 },
    cues: { open: [0.05, 0.25], end: [0.65, 1, 1.3] }, // estimated: set by ear at #sync
    fx: 'split', ink: '#fff2f2', colors: ['#070203', '#4a0b12', '#b3122a', '#ff8f4d'], ribs: [14, 1, .6]
  }
]

export const songs = list.filter(s => !s.draft)
export const drafts = list.filter(s => s.draft)
