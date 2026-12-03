export type VendorFacing = 'down' | 'left' | 'right';

export interface PlazaVendorSprites {
  greenMerchant: Record<VendorFacing, HTMLCanvasElement>;
  stripedMerchant: Record<VendorFacing, HTMLCanvasElement>;
  tailorMerchant: Record<VendorFacing, HTMLCanvasElement>;
  potionMage: {
    brew: HTMLCanvasElement[];
    idle: Record<VendorFacing, HTMLCanvasElement>;
  };
  cauldron: HTMLCanvasElement;
  blacksmith: {
    forge: HTMLCanvasElement[];
    idle: Record<VendorFacing, HTMLCanvasElement>;
  };
  anvil: HTMLCanvasElement;
}

const VENDOR_PALETTE: Record<string, string> = {
  '.': '',
  'K': '#0b0d12', // Crisp pixel ink outline
  'S': '#d6bca2', // Skin highlight
  's': '#aa8d72', // Skin shadow
  'E': '#14171f', // Eyes
  // Hair & beards
  'H': '#4c3220',
  'h': '#755035',
  'W': '#e0dbd0', // Silver/white wizard beard
  'w': '#a6a198',
  'B': '#29211c', // Dark smith hair & beard
  'b': '#42362e',
  // Wood/leather boots, straps & hammer shaft
  'L': '#4a311f',
  'l': '#704d33',
  // Aprons, shirts & parchment
  'A': '#e6dcc8', // Cream linen
  'a': '#b8ad96',
  // Green stall merchant vest & cap
  'G': '#4e733e',
  'g': '#354f29',
  // Crimson / Red-White tent clothing & headband
  'R': '#9e3840',
  'r': '#6c2329',
  'T': '#cca04e', // Brass buckle / gold trim
  // Mage robes, pointed hat & cauldron alchemy colors
  'M': '#3d3069',
  'm': '#261d45',
  'P': '#6a4ea6', // Wizard robe trim
  'C': '#64f0e8', // Glowing cyan potion
  'c': '#c26df2', // Glowing magenta sparkle
  'V': '#8658e8', // Vibrant arcane violet brew
  'v': '#5432a8', // Deep violet brew shadow
  'X': '#2d333f', // Cast-iron cauldron body
  'x': '#5d677a', // Cauldron iron specular highlight
  'o': '#e8682c', // Hearth ember orange
  // Blacksmith forge, iron & steel
  'I': '#5a6370', // Forged iron body
  'i': '#9ba7ba', // Bright tempered steel edge
  'd': '#353c47', // Deep iron bevel shadow
  'F': '#b8622a', // Weathered leather smith apron
  'f': '#7d3d18',
  'O': '#ffaa3b', // Hot ember glow
  // Dark tunic / trousers
  'D': '#212630',
  'U': '#323845',
};

function renderGridCanvas(grid: string[], width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  const rows = Math.min(height, grid.length);
  for (let y = 0; y < rows; y++) {
    const row = grid[y];
    const cols = Math.min(width, row.length);
    for (let x = 0; x < cols; x++) {
      const col = VENDOR_PALETTE[row[x]];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

function mirrorHorizontal(grid: string[]): string[] {
  return grid.map((r) => r.split('').reverse().join(''));
}

// ---------------------------------------------------------------------------
// 1. Olive-Green Stall Merchant ("Mercador Téo") — 22x27 static booth sprite
//    Tailored shoulder width & baker cap so he sits centered inside the booth
// ---------------------------------------------------------------------------
const GREEN_MERCHANT_DOWN = [
  '......................',
  '......................',
  '........KKKKKK........',
  '.......KggggggK.......',
  '......KgGGGGGGgK......',
  '......KKKKKKKKKK......',
  '.......KHSSSSSHK......',
  '......KHSSSSSSSHK.....',
  '......KSEsSSsESK......',
  '.......KSHHHHSK.......',
  '.......KSHhhHSK.......',
  '......KGGGGGGGGK......',
  '.....KGAAAAAAAAK......',
  '.....KGGAAATAAAGK.....',
  '.....KGSAAAAAAASGK....',
  '.....KKGAAAAAAAGKK....',
  '......KGaaAAAaaGK.....',
  '.......KGGGGGGGK......',
  '.......KDDDDDDDK......',
  '.......KDDK.KDDK......',
  '.......KDDK.KDDK......',
  '.......KLLK.KLLK......',
  '.......KKKK.KKKK......',
  '......................',
  '......................',
  '......................',
  '......................',
];

const GREEN_MERCHANT_RIGHT = [
  '......................',
  '......................',
  '........KKKKKK........',
  '.......KggggggK.......',
  '......KgGGGGGGgK......',
  '......KKKKKKKKKK......',
  '.......KHHSSSSHK......',
  '.......KHHSSSSESK.....',
  '.......KHHSSSSSSK.....',
  '.......KSHHHHSK.......',
  '.......KSHhhHSK.......',
  '......KGGGGGGGGK......',
  '......KGAAAAAGGK......',
  '......KGGAAATGGK......',
  '......KGGAAASSGK......',
  '.......KGAAAAKK.......',
  '.......KGaaAAaK.......',
  '.......KGGGGGGK.......',
  '.......KDDDDDDK.......',
  '.......KDDK.KDK.......',
  '.......KDDK.KDK.......',
  '.......KLLK.KLK.......',
  '.......KKKK.KKK.......',
  '......................',
  '......................',
  '......................',
  '......................',
];

// ---------------------------------------------------------------------------
// 2. Striped Stall Merchant ("Escriba Otávio") — 22x27 static booth sprite
//    Scholarly hood-beret, gold monocle glint & crimson doublet with neat shoulders
// ---------------------------------------------------------------------------
const STRIPED_MERCHANT_DOWN = [
  '......................',
  '......................',
  '........KKKKKK........',
  '.......KRRRRRRK.......',
  '......KRRrTTrRRK......',
  '......KKKKKKKKKK......',
  '.......KBSSSSSBK......',
  '......KBSSSSSSSBK.....',
  '......KSEsSSsTSK......',
  '.......KSBBBBSK.......',
  '.......KSBbbBSK.......',
  '......KAAAAAAAAK......',
  '.....KRRRRRRRRRRK.....',
  '.....KRRATTTTARK......',
  '.....KRSAAAAAAASRK....',
  '.....KKRAAAAAAARKK....',
  '......KRrrAAAaaRK.....',
  '.......KRRRRRRRK......',
  '.......KDDDDDDDK......',
  '.......KDDK.KDDK......',
  '.......KDDK.KDDK......',
  '.......KLLK.KLLK......',
  '.......KKKK.KKKK......',
  '......................',
  '......................',
  '......................',
  '......................',
];

const STRIPED_MERCHANT_RIGHT = [
  '......................',
  '......................',
  '........KKKKKK........',
  '.......KRRRRRRK.......',
  '......KRRrTTrRRK......',
  '......KKKKKKKKKK......',
  '.......KBBSSSSBK......',
  '.......KBBSSSSTSK.....',
  '.......KBBSSSSSSK.....',
  '.......KSBBBBSK.......',
  '.......KSBbbBSK.......',
  '......KAAAAAAAAK......',
  '......KRRRRRRRRK......',
  '......KRRAAATRKK......',
  '......KRRAAASSRK......',
  '.......KRAAAAKK.......',
  '.......KRrrAAaK.......',
  '.......KRRRRRRK.......',
  '.......KDDDDDDK.......',
  '.......KDDK.KDK.......',
  '.......KDDK.KDK.......',
  '.......KLLK.KLK.......',
  '.......KKKK.KKK.......',
  '......................',
  '......................',
  '......................',
  '......................',
];

// ---------------------------------------------------------------------------
// 3. Upper-Right Red & White Fabric Tent Seamstress ("Costureira Helena")
// ---------------------------------------------------------------------------
const TAILOR_MERCHANT_DOWN = [
  '......................',
  '......................',
  '......................',
  '........KKKKKK........',
  '.......KhHHHHhK.......',
  '......KhHHHHHHhK......',
  '......KhHSSSShhK......',
  '......KHSSSSSSHK......',
  '......KSEsSSsESK......',
  '.......KSSSSSSK.......',
  '......KTTTTTTTTK......',
  '......KRRRRRRRRK......',
  '.....KRRATTTTARKK.....',
  '....KRRRAAAAAAARRK....',
  '....KRSRAAAAAAASRK....',
  '....KKKRAAAAAAAKKK....',
  '.....KKRrrrrrrrRKK....',
  '.......KRRRRRRRK......',
  '.......KrrrrrrrK......',
  '.......KDDK.KDDK......',
  '.......KDDK.KDDK......',
  '.......KLLK.KLLK......',
  '.......KKKK.KKKK......',
  '......................',
  '......................',
  '......................',
  '......................',
];

const TAILOR_MERCHANT_RIGHT = [
  '......................',
  '......................',
  '......................',
  '........KKKKKK........',
  '.......KhHHHHhK.......',
  '......KhHHHHHHhK......',
  '......KhHHSSSShK......',
  '......KHHSSSSESK......',
  '......KHHSSSSSSK......',
  '.......KSSSSSSK.......',
  '......KTTTTTTTTK......',
  '......KRRRRRRRRK......',
  '.....KRRAAAAARRK......',
  '.....KRRRAAATRKK......',
  '.....KRRRAAASSRK......',
  '......KKRAAAAKK.......',
  '......KKRrrrrrKK......',
  '.......KRRRRRRK.......',
  '.......KrrrrrrK.......',
  '.......KDDK.KDK.......',
  '.......KDDK.KDK.......',
  '.......KLLK.KLK.......',
  '.......KKKK.KKK.......',
  '......................',
  '......................',
  '......................',
  '......................',
];

// ---------------------------------------------------------------------------
// 4. Potion Mage ("Mago Balduíno") — Idle showcase (22x27) + 4-frame cauldron stirring (24x28)
//    Strictly TWO arms in every frame: both hands guide a wooden stirring ladle into the cauldron
// ---------------------------------------------------------------------------
const MAGE_DOWN = [
  '..........KK..........',
  '.........KMMK.........',
  '........KMPMMK........',
  '.......KMMMMMMK.......',
  '.....KKTTTTTTTTKK.....',
  '....KMMMMMMMMMMMMK....',
  '.....KKSSSSSSSSKK.....',
  '......KSEsSSsESK......',
  '......KSWWWWWWWK......',
  '..KK...KWWwwWWK.......',
  '.KCK..KMPWWWWPMK......',
  '.KLK.KMMMPWWPMMMK.....',
  '..KLKMMMMPTPPMMMMK....',
  '..KLKMSMMMPPMMMMKCK...',
  '..KLKKKMMMPPMMMKCCK...',
  '..KL.KKmmmmmmmmKKK....',
  '..KL..KMMMMMMMMK......',
  '..KL..KMMmMMmMMK......',
  '..KL..KMMmMMmMMK......',
  '..KL..KMMmMMmMMK......',
  '..KL..KmmMMMMmmK......',
  '..KK...KLLKKLLK.......',
  '.......KKKKKKKK.......',
  '......................',
  '......................',
  '......................',
  '......................',
];

const MAGE_RIGHT = [
  '..........KK..........',
  '.........KMMK.........',
  '........KMPMMK........',
  '.......KMMMMMMK.......',
  '.....KKTTTTTTTTKK.....',
  '....KMMMMMMMMMMMMK....',
  '......KHHSSSSSSK......',
  '......KHHSSSSESK......',
  '......KHHWWWWWWK......',
  '.......KWWwwWWK..KK...',
  '......KMPWWWWPK..KCK..',
  '.....KMMMPWWPMK..KLK..',
  '.....KMMMPTPPMMK.KLK..',
  '.....KMMMMSSSMKCKKLK..',
  '......KKMMMPMMKCCKLK..',
  '......KKmmmmmmKKKLLK..',
  '......KMMMMMMMK..KLK..',
  '......KMMmMMmMK..KLK..',
  '......KMMmMMmMK..KLK..',
  '......KMMmMMmMK..KLK..',
  '......KmmMMMMmK..KLK..',
  '.......KLLKKLK...KKK..',
  '.......KKKKKKK........',
  '......................',
  '......................',
  '......................',
  '......................',
];

// Frame 0: Leaning slightly forward, pushing stirring ladle far into the cauldron
const MAGE_BREW_OUT = [
  '...........KK...........',
  '..........KMMK..........',
  '.........KMPMMK.........',
  '........KMMMMMMK........',
  '......KKTTTTTTTTKK......',
  '.....KMMMMMMMMMMMMK.....',
  '.......KSSSSSSHHK.......',
  '.......KSESSSSHHK.......',
  '.......KWWWWWWWHK.......',
  '........KWWwwWWK........',
  '.......KMPWWWWPMK.......',
  '......KMMMPWWPMMMK......',
  '....KKMMMMPTPPMMMK......',
  '...KSSMMMMMPPMMMMK......',
  '..KlSKKMMmMPPMMMMK......',
  '.KlLKKKKmmmmmmmmK.......',
  '.KLLK...KMMMMMMMMK......',
  'KCLKK...KMMmMMmMMK......',
  'KCK.....KMMmMMmMMK......',
  '.KK.....KMMmMMmMMK......',
  '........KmmMMMMmmK......',
  '.........KLLKKLLK.......',
  '.........KKKKKKKK.......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

// Frame 1: Sweeping the ladle smoothly across the front arc of the brew
const MAGE_BREW_FRONT = [
  '............KK..........',
  '...........KMMK.........',
  '..........KMPMMK........',
  '.........KMMMMMMK.......',
  '.......KKTTTTTTTTKK.....',
  '......KMMMMMMMMMMMMK....',
  '........KSSSSSSHHK......',
  '........KSESSSSHHK......',
  '........KWWWWWWWHK......',
  '.........KWWwwWWK.......',
  '........KMPWWWWPMK......',
  '.......KMMMPWWPMMMK.....',
  '.....KKMMMMPTPPMMMK.....',
  '....KSSMMMMMPPMMMMK.....',
  '...KlSKKMMmMPPMMMMK.....',
  '...KLLKKKmmmmmmmmK......',
  '..KlLK...KMMMMMMMMK.....',
  '..KLLK...KMMmMMmMMK.....',
  '..KCVK...KMMmMMmMMK.....',
  '..KKK....KMMmMMmMMK.....',
  '.........KmmMMMMmmK.....',
  '..........KLLKKLLK......',
  '..........KKKKKKKK......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

// Frame 2: Drawing the ladle back near the cauldron center, upright posture
const MAGE_BREW_IN = [
  '............KK..........',
  '...........KMMK.........',
  '..........KMPMMK........',
  '.........KMMMMMMK.......',
  '.......KKTTTTTTTTKK.....',
  '......KMMMMMMMMMMMMK....',
  '........KSSSSSSHHK......',
  '........KSESSSSHHK......',
  '........KWWWWWWWHK......',
  '.........KWWwwWWK.......',
  '........KMPWWWWPMK......',
  '.......KMMMPWWPMMMK.....',
  '......KMMMMPTPPMMMK.....',
  '.....KSSMMMMPPMMMMK.....',
  '....KlSKMMmMPPMMMMK.....',
  '....KLLKKmmmmmmmmK......',
  '...KlLK..KMMMMMMMMK.....',
  '...KLLK..KMMmMMmMMK.....',
  '...KCK...KMMmMMmMMK.....',
  '...KK....KMMmMMmMMK.....',
  '.........KmmMMMMmmK.....',
  '..........KLLKKLLK......',
  '..........KKKKKKKK......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

// Frame 3: Lifting & looping ladle over the back rim with glowing arcane drip
const MAGE_BREW_LIFT = [
  '...........KK...........',
  '..........KMMK..........',
  '.........KMPMMK.........',
  '........KMMMMMMK........',
  '......KKTTTTTTTTKK......',
  '.....KMMMMMMMMMMMMK.....',
  '.......KSSSSSSHHK.......',
  '.......KSESSSSHHK.......',
  '.......KWWWWWWWHK.......',
  '........KWWwwWWK........',
  '.......KMPWWWWPMK.......',
  '....KKKMMMPWWPMMMK......',
  '...KSSMMMMPTPPMMMK......',
  '..KlSKKMMMMMPPMMMK......',
  '.KlLKKKKMMmMPPMMMK......',
  '.KLLK...KmmmmmmmmK......',
  'KCLKK...KMMMMMMMMK......',
  'KCK.....KMMmMMmMMK......',
  '.KK.....KMMmMMmMMK......',
  '........KMMmMMmMMK......',
  '........KmmMMMMmmK......',
  '.........KLLKKLLK.......',
  '.........KKKKKKKK.......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

// ---------------------------------------------------------------------------
// 4b. Sculpted Cast-Iron Potion Cauldron + Hearth Embers (20x18 -> 40x36)
// ---------------------------------------------------------------------------
const CAULDRON_GRID = [
  '....................',
  '....................',
  '....KKKKKKKKKKKK....',
  '..KKxxVVCCCCVVxxKK..',
  '.KxVVCCcVVVVcCCVVxK.',
  '.KxxVVvvvvvvvvVVxxK.',
  '..KKxxxxxxxxxxxxKK..',
  '.KKXxxxxxxxxxxxxXKK.',
  'KXXxXXXXXXXXXXXXxXXK',
  'KXXxXXxxXXXXXXXdXXXK',
  '.KKXXXXxXXXXXXXddKK.',
  '..KXXXXXXXXXXXXddK..',
  '..KXXXXXXXXXXXdddK..',
  '...KXXXdddddddddK...',
  '....KKKKKKKKKKKK....',
  '...KXXK.KooK.KXXK...',
  '...KKK.KoOOoK.KKK...',
  '........KKKK........',
];

// ---------------------------------------------------------------------------
// 5. Forging Blacksmith ("Ferreiro Breno") — 24x28 crisp muscular smith + detailed cross-peen hammer
//    Strictly TWO arms in every pose: left arm swings the hammer, right arm steadies tongs at apron
// ---------------------------------------------------------------------------
const SMITH_FORGE_READY = [
  '........................',
  '........................',
  '........................',
  '.........KKKKKKK........',
  '........KBBBBBBBK.......',
  '.......KRRRRRRRRRK......',
  '.......KBSSSSSSBBK......',
  '.......KBSESSSsBBK......',
  '.......KBBSSSSBBBK......',
  '........KBBBBBBBK.......',
  '.......KUUFFFFUUK.......',
  '...KKK.KUSFFFFFUUK......',
  '..KiIIKKSSFFfFFSSK......',
  '..KIIIKLSSFFFFFSSK......',
  '..KdIIKLLKFFFTFFSK......',
  '...KKK.KKKFFffFFKK......',
  '........KFFFFFFFK.......',
  '........KFFffFFFK.......',
  '........KDDDDDDDK.......',
  '........KDDK.KDDK.......',
  '........KDDK.KDDK.......',
  '........KLLK.KLLK.......',
  '........KKKK.KKKK.......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const SMITH_FORGE_HIGH = [
  '.KKKK...................',
  'KiIIiK..................',
  'KIIIIdK.................',
  '.KKKdKL..KKKKKKK........',
  '.....KLLKBBBBBBBK.......',
  '.....KSSKRRRRRRRRK......',
  '.....KSSKBSSSSSSBBK.....',
  '......KSKBSESSSsBBK.....',
  '......KKKBBSSSSBBBK.....',
  '.......KKKBBBBBBBK......',
  '........KUUFFFFUUK......',
  '........KFFFFFFUSSK.....',
  '........KFFfFFFUSSK.....',
  '........KFFFFFFSSK......',
  '........KFFFTFFSK.......',
  '........KFFffFFKK.......',
  '........KFFFFFFFK.......',
  '........KFFffFFFK.......',
  '........KDDDDDDDK.......',
  '........KDDK.KDDK.......',
  '........KDDK.KDDK.......',
  '........KLLK.KLLK.......',
  '........KKKK.KKKK.......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const SMITH_FORGE_STRIKE = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.........KKKKKKK........',
  '........KBBBBBBBK.......',
  '.......KRRRRRRRRRK......',
  '.......KBSSSSSSBBK......',
  '.......KBSESSSsBBK......',
  '.......KBBSSSSBBBK......',
  '........KBBBBBBBK.......',
  '.......KUUFFFFUUK.......',
  '......KUSKFFFFFUUK......',
  '.....KSSKKFFfFFSSK......',
  '....KSSK.KFFFFFSSK......',
  '..KKLLK..KFFFTFFSK......',
  '.KLLKK...KFFffFFKK......',
  'KiIIiK...KFFFFFFFK......',
  'KIIIIdK..KDDDDDDDK......',
  'KdIIiK...KDDK.KDDK......',
  '.KKKK....KDDK.KDDK......',
  '.........KLLK.KLLK......',
  '.........KKKK.KKKK......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const SMITH_FORGE_REBOUND = [
  '........................',
  '........................',
  '........................',
  '.........KKKKKKK........',
  '........KBBBBBBBK.......',
  '.......KRRRRRRRRRK......',
  '.......KBSSSSSSBBK......',
  '.......KBSESSSsBBK......',
  '.......KBBSSSSBBBK......',
  '........KBBBBBBBK.......',
  '.......KUUFFFFUUK.......',
  '......KUSKFFFFFUUK......',
  '...KKKKSSKFFfFFSSK......',
  '..KiIIKL.KFFFFFSSK......',
  '..KIIIKL.KFFFTFFSK......',
  '..KdIIK..KFFffFFKK......',
  '...KKK...KFFFFFFFK......',
  '.........KFFffFFFK......',
  '.........KDDDDDDDK......',
  '.........KDDK.KDDK......',
  '.........KDDK.KDDK......',
  '.........KLLK.KLLK......',
  '.........KKKK.KKKK......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const SMITH_IDLE_DOWN = [
  '........................',
  '........................',
  '........................',
  '.........KKKKKKK........',
  '........KBBBBBBBK.......',
  '.......KRRRRRRRRRK......',
  '.......KBSSSSSSBBK......',
  '.......KBBSSSSSBBK......',
  '.......KSEsSSsESK.......',
  '........KSBBBBKS........',
  '........KBBBBBBBK.......',
  '.......KUUFFFFUUK.......',
  '......KSSFFffFFSSK......',
  '......KSSFFTTFFSSK......',
  '......KSSFFFFFFSSK......',
  '......KKKFFffFFKLKK.....',
  '........KFFFFFFKiIK.....',
  '........KFFffFFKdIK.....',
  '........KDDDDDDKKKK.....',
  '........KDDK.KDDK.......',
  '........KDDK.KDDK.......',
  '........KLLK.KLLK.......',
  '........KKKK.KKKK.......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const SMITH_IDLE_LEFT = [
  '........................',
  '........................',
  '........................',
  '.........KKKKKKK........',
  '........KBBBBBBBK.......',
  '.......KRRRRRRRRRK......',
  '.......KBSSSSSSBBK......',
  '.......KBSESSSsBBK......',
  '.......KBBSSSSBBBK......',
  '........KBBBBBBBK.......',
  '.......KUUFFFFUUK.......',
  '......KSSFFffFFSSK......',
  '......KSSFFFFFFSSK......',
  '......KSSFFTTFFSSK......',
  '.......KKFFKLFFKK.......',
  '........KKiIKFFFK.......',
  '........KKdIKFFfK.......',
  '.........KKKKDDDK.......',
  '........KDDK.KDK........',
  '........KDDK.KDK........',
  '........KLLK.KLK........',
  '........KKKK.KKK........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

// ---------------------------------------------------------------------------
// 6. Sculpted Blacksmith Anvil + Banded Oak Stump + Ember Dish (20x18 -> 40x36)
// ---------------------------------------------------------------------------
const ANVIL_GRID = [
  '....................',
  '....................',
  '....KKKKKKKKKKKKK...',
  '..KKiiiiiiiiiiiiIK..',
  '.KiIIIIIIIIIIIIIdIK.',
  'KKddIIIIIIIIIIIIddK.',
  '..KKKddIIIIIIIddKK..',
  '.....KKIIIIIIIKK....',
  '......KIIIdIIIK.....',
  '.....KKIIdddIIKK....',
  '....KdddIIIIIdddK...',
  '...KKKKKKKKKKKKKK...',
  '...KllllllllllllK...',
  '...KIIIIIIIIIIIIK...',
  '...KlLLllLLllLLlK...',
  '...KlLLllLLllLLlK...',
  '...KKKKKKKKKKKKKK...',
  '....................',
];

let cachedVendors: PlazaVendorSprites | null = null;

export function getPlazaVendorSprites(): PlazaVendorSprites {
  if (cachedVendors) return cachedVendors;

  const greenRight = renderGridCanvas(GREEN_MERCHANT_RIGHT, 22, 27);
  const greenLeft = renderGridCanvas(mirrorHorizontal(GREEN_MERCHANT_RIGHT), 22, 27);

  const stripedRight = renderGridCanvas(STRIPED_MERCHANT_RIGHT, 22, 27);
  const stripedLeft = renderGridCanvas(mirrorHorizontal(STRIPED_MERCHANT_RIGHT), 22, 27);

  const tailorRight = renderGridCanvas(TAILOR_MERCHANT_RIGHT, 22, 27);
  const tailorLeft = renderGridCanvas(mirrorHorizontal(TAILOR_MERCHANT_RIGHT), 22, 27);

  const mageRight = renderGridCanvas(MAGE_RIGHT, 22, 27);
  const mageLeft = renderGridCanvas(mirrorHorizontal(MAGE_RIGHT), 22, 27);

  const smithLeft = renderGridCanvas(SMITH_IDLE_LEFT, 24, 28);
  const smithRight = renderGridCanvas(mirrorHorizontal(SMITH_IDLE_LEFT), 24, 28);

  cachedVendors = {
    greenMerchant: {
      down: renderGridCanvas(GREEN_MERCHANT_DOWN, 22, 27),
      left: greenLeft,
      right: greenRight,
    },
    stripedMerchant: {
      down: renderGridCanvas(STRIPED_MERCHANT_DOWN, 22, 27),
      left: stripedLeft,
      right: stripedRight,
    },
    tailorMerchant: {
      down: renderGridCanvas(TAILOR_MERCHANT_DOWN, 22, 27),
      left: tailorLeft,
      right: tailorRight,
    },
    potionMage: {
      brew: [
        renderGridCanvas(MAGE_BREW_OUT, 24, 28),
        renderGridCanvas(MAGE_BREW_FRONT, 24, 28),
        renderGridCanvas(MAGE_BREW_IN, 24, 28),
        renderGridCanvas(MAGE_BREW_LIFT, 24, 28),
      ],
      idle: {
        down: renderGridCanvas(MAGE_DOWN, 22, 27),
        left: mageLeft,
        right: mageRight,
      },
    },
    cauldron: renderGridCanvas(CAULDRON_GRID, 20, 18),
    blacksmith: {
      forge: [
        renderGridCanvas(SMITH_FORGE_READY, 24, 28),
        renderGridCanvas(SMITH_FORGE_HIGH, 24, 28),
        renderGridCanvas(SMITH_FORGE_STRIKE, 24, 28),
        renderGridCanvas(SMITH_FORGE_REBOUND, 24, 28),
      ],
      idle: {
        down: renderGridCanvas(SMITH_IDLE_DOWN, 24, 28),
        left: smithLeft,
        right: smithRight,
      },
    },
    anvil: renderGridCanvas(ANVIL_GRID, 20, 18),
  };

  return cachedVendors;
}
