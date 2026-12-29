// The family tree: records that are not in the supercut, and documented links
// between records. Every link has a source; records with no link are drawn as
// loose stars, because sharing the phrase is not proof of descent.
const WS = 'https://www.whosampled.com/sample/'
const WIKI = 'https://en.wikipedia.org/wiki/'

//   art: whose YouTube thumbnail to use as the sleeve, as in songs.js.
export const relatives = [
  { id: 'day-o', title: 'Day-O (The Banana Boat Song)', artist: 'Harry Belafonte', year: 1956, like: '6-foot-7-foot-2010', art: { id: '2fOYVM1hS-M' } },
  { id: 'black-frost', title: 'Black Frost', artist: 'Grover Washington Jr.', year: 1974, art: { id: 'CgMiC-o3SRc' } },
  { id: 'yearning', title: 'Yearning for Your Love', artist: 'The Gap Band', year: 1980, art: { id: 'afqzUbvi7D8' } },
  { id: 'sugar-hill', title: 'Sugar Hill', artist: 'AZ feat. Miss Jones', year: 1995, art: { id: 'uKRcCyAOHWk' } },
  { id: 'doe-or-die', title: 'Doe or Die', artist: 'AZ', year: 1995, art: { id: '1VI2HHeXNIQ' } },
  { id: 'keep-it-real', title: 'Keep It Real', artist: 'Miilkbone', year: 1995, like: 'ysiv-2018', art: { id: 'Sy2NgpievZU' } },
  { id: 'gimme-yours', title: 'Gimme Yours', artist: 'AZ feat. Nas', year: 1995, art: { id: 'Rtow-CvKIjY', x: 1 } },
  { id: 'yes-yes-yall', title: "Yes Yes Y'all", artist: 'Will Smith feat. Camp Lo', year: 1997, art: { id: 'Js-PUOPRE6A' } },
  { id: 'essence', title: 'The Essence', artist: 'AZ feat. Nas', year: 2002, art: { id: 'Ac4aoxXy6G8' } },
  { id: 'train-robbery', title: 'Train Robbery', artist: 'Kool G Rap & DJ Polo', year: 1992, like: 'dirty-south-1995', art: { id: 'S5JlnZuMxrA' } },
  { id: 'beautiful-bliss', title: 'Beautiful Bliss', artist: 'Wale feat. J. Cole & Melanie Fiona', year: 2009, like: 'farewell-2010', art: { id: 'OgJ8ZTs4N0Q' } },
  { id: 'i-95', title: 'I-95', artist: 'Styles P', year: 2007, art: { id: 'PgRSc_LRTQU' } },
  { id: 'elmatic', title: "Life's a Bitch", artist: "Elzhi feat. Royce da 5'9\"", year: 2011, art: { id: '3UylX793NsA' } },
  { id: 'my-mentality', title: 'My Mentality', artist: 'David Dallas feat. Freddie Gibbs', year: 2013, art: { id: 'SFBDkeM-HCU' } },
  { id: 'carry-on', title: 'Carry On', artist: 'Statik Selektah feat. Joey Bada$$ & Freddie Gibbs', year: 2014, art: { id: 'pK1syEwr3as' } },
  { id: 'ugly', title: 'Ugly', artist: '$uicideboy$', year: 2015, like: '6-foot-7-foot-2010', art: { id: '8rEb50MpQxM' } },
  { id: 'teething', title: 'Teething (Live)', artist: 'Deftones', year: 1996, like: 'affirmative-action-1996', art: { id: 'x5Zl7Bb9wSc' } },
  { id: 'on-the-bible', title: 'On the Bible', artist: 'BabyTron', year: 2021, art: { id: 'sbteFEPcuLA' } }
]

// [newer, what it does to, older, source]
export const links = [
  ['nas-az-1994', 'samples', 'yearning', WS + "754/"],
  ['nas-az-1994', 'samples', 'black-frost', WIKI + "Life's_a_Bitch_(song)"],
  ['sugar-hill', 'reworks', 'nas-az-1994', WS + '103783/'],
  ['doe-or-die', 'reworks', 'nas-az-1994', WS + '120431/'],
  ['gimme-yours', 'reworks', 'nas-az-1994', WS + '34219/'],
  ['keep-it-real', 'samples', 'nas-az-1994', WIKI + 'Keep_It_Real_(Miilkbone_song)'],
  ['affirmative-action-1996', 'name-checks', 'nas-az-1994', WIKI + "Life's_a_Bitch_(song)"],
  ['teething', 'quotes', 'nas-az-1994', WS + '366441/'],
  ['yes-yes-yall', 'reworks', 'yearning', WS + '16457/'],
  ['essence', 'name-checks', 'nas-az-1994', 'https://lrclib.net/search/AZ%20The%20Essence'],
  ['beautiful-bliss', 'name-checks', 'nas-az-1994', 'https://lrclib.net/search/Wale%20Beautiful%20Bliss'],
  ['i-95', 'samples', 'yearning', WS + '4938/'],
  ['elmatic', 'remakes', 'nas-az-1994', 'https://lrclib.net/search/Elzhi%20Life%27s%20a%20Bitch'],
  ['my-mentality', 'reworks', 'nas-az-1994', WS + '221412/'],
  ['carry-on', 'samples', 'nas-az-1994', WIKI + "Life's_a_Bitch_(song)"],
  ['ugly', 'samples', 'nas-az-1994', WS + '375295/'],
  ['ysiv-2018', 'reworks', 'nas-az-1994', WIKI + 'YSIV'],
  ['ysiv-2018', 'samples', 'keep-it-real', WIKI + 'YSIV'],
  ['on-the-bible', 'samples', 'yearning', WS + '1047954/'],
  ['6-foot-7-foot-2010', 'samples', 'day-o', WIKI + '6_Foot_7_Foot'],
  ['night-light-2002', 'answers', 'daylight-2001', WIKI + 'Daylight_(EP)']
]

// The same link read from the older record's side.
export const reverse = { samples: 'sampled by', reworks: 'reworked by', 'name-checks': 'name-checked by', quotes: 'quoted by', remakes: 'remade by', answers: 'answered by' }
