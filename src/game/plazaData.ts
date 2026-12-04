import {
  Interactable,
  PlazaNpc,
  PlazaShopDef,
  PlazaShopId,
  PropEntity,
  Vec2,
} from './types';

export const PLAZA_CENTER_X = 2800;
export const PLAZA_CENTER_Y = 128;

export const PLAZA_MAP_W = 960;
export const PLAZA_MAP_H = 540;
export const PLAZA_MAP_X = PLAZA_CENTER_X - PLAZA_MAP_W / 2; // 2320
export const PLAZA_MAP_Y = PLAZA_CENTER_Y - PLAZA_MAP_H / 2; // -142

/** Player tumbles out of the main north archway onto the open cobblestones just above the central fountain */
export const PLAZA_ARRIVAL_START_Y = -6;
export const PLAZA_SPAWN_X = 2800;
export const PLAZA_SPAWN_Y = 44;

/** Light source origin at the massive arched gateway */
export const PLAZA_GATE_LIGHT_X = 2800;
export const PLAZA_GATE_LIGHT_Y = -104;

export const PLAZA_SHOPS: Record<PlazaShopId, PlazaShopDef> = {
  shop_bakery: {
    id: 'shop_bakery',
    name: 'Tenda Verde & Fornadas',
    subtitle: 'Mercador da tenda verde com pães quentes, frutas e provisões',
    merchantName: 'Mercador Téo',
    merchantRole: 'Vendedor da Tenda Verde',
    greeting:
      'Pelas pedras antigas! Você praticamente atravessou o clarão do portão norte inteiro... Chegue mais perto e pegue algo para firmar os passos.',
    accentHex: '#7fa858',
    wares: [
      {
        id: 'ware_bread_honey',
        name: 'Broa de Mel Real',
        price: 4,
        category: 'Fornada',
        description: 'Pão macio de trigo dourado glaceado com mel silvestre da praça.',
        reaction: 'Acabou de sair do forno! Coma devagar, o mel ainda está morno.',
      },
      {
        id: 'ware_apple_tart',
        name: 'Torta Rústica de Maçã',
        price: 6,
        category: 'Doçaria',
        description: 'Massa folhada amanteigada recheada com maçãs cozidas na canela.',
        reaction: 'Receita tradicional de outono. Uma mordida espanta o susto do portal!',
      },
      {
        id: 'ware_travel_biscuit',
        name: 'Biscoito de Viagem',
        price: 3,
        category: 'Provisão',
        description: 'Roscas secas com ervas finas ideais para explorar as vielas.',
        reaction: 'Leve no bolso se for descer pelas vielas sombreadas da cidade.',
      },
    ],
  },
  shop_alchemy: {
    id: 'shop_alchemy',
    name: 'Boticário Flor de Lua',
    subtitle: 'O Mago das Poções atende no canto da prateleira luminosa',
    merchantName: 'Mago Balduíno',
    merchantRole: 'Mestre das Poções',
    greeting:
      'Hm... seus olhos ainda trazem o reflexo daquela luz branca do portão. Os meus frascos sentiram sua chegada antes mesmo de você pisar nos paralelepípedos.',
    accentHex: '#9d6be8',
    wares: [
      {
        id: 'ware_mint_elixir',
        name: 'Elixir Ciano de Menta',
        price: 7,
        category: 'Elixir',
        description: 'Infusão refrescante em vidro soprado que revigora os sentidos.',
        reaction: 'Basta uma gota para clarear os pensamentos após atravessar a luz.',
      },
      {
        id: 'ware_amber_incense',
        name: 'Tintura Âmbar & Cedro',
        price: 5,
        category: 'Aromático',
        description: 'Extrato perfumado para manter a calma em cantos sombrios.',
        reaction: 'O aroma lembra bosques antigos longe da neblina da cidade.',
      },
      {
        id: 'ware_star_vial',
        name: 'Frasco Magenta Luminoso',
        price: 10,
        category: 'Curiosidade',
        description: 'Pequeno vidro com sais minerais que cintilam intensamente no escuro.',
        reaction: 'Um segredo raro da praça. Guarde bem perto de você!',
      },
    ],
  },
  shop_market: {
    id: 'shop_market',
    name: 'Feira da Colheita Norte',
    subtitle: 'Carnes defumadas, cestas do pomar e queijos curados',
    merchantName: 'Banca do Norte',
    merchantRole: 'Provisões da Muralha',
    greeting:
      'Os cestos estão cheios com a colheita desta manhã. Sirva-se à vontade das especiarias e frutos do vale.',
    accentHex: '#6ea854',
    wares: [
      {
        id: 'ware_crimson_apples',
        name: 'Cesta de Maçãs Rubras',
        price: 3,
        category: 'Pomar',
        description: 'Frutas colhidas ao amanhecer nos pomares além das muralhas.',
        reaction: 'Docinhas e crocantes! Escolha as mais vermelhas da banca.',
      },
      {
        id: 'ware_aged_cheese',
        name: 'Queijo Curado do Vale',
        price: 5,
        category: 'Laticínio',
        description: 'Peça artesanal maturada em tábuas de carvalho por seis luas.',
        reaction: 'Combina perfeitamente com pão rústico para a jornada.',
      },
      {
        id: 'ware_sun_bouquet',
        name: 'Ervas & Especiarias Secas',
        price: 4,
        category: 'Tempero',
        description: 'Maço perfumado pendurado sob o toldo listrado da feira.',
        reaction: 'Aroma forte para espantar o cheiro de pedra fria do corredor.',
      },
    ],
  },
  shop_tailor: {
    id: 'shop_tailor',
    name: 'Tenda Branca e Vermelha — Seda da Coroa',
    subtitle: 'Rolos de tecido colorido, veludos finos e fios dourados',
    merchantName: 'Costureira Helena',
    merchantRole: 'Alfaiate da Tenda Branca e Vermelha',
    greeting:
      'Esse terno escuro que você veste veio de muito longe... Se precisar de tecidos dignos da praça ou luvas para o frio das vielas, entre e escolha.',
    accentHex: '#c95c6b',
    wares: [
      {
        id: 'ware_royal_scarf',
        name: 'Lenço de Seda Carmesim',
        price: 8,
        category: 'Vestuário',
        description: 'Tecido leve com barras bordadas em fio dourado das oficinas locais.',
        reaction: 'Fica impecável sob a claridade do grande portão.',
      },
      {
        id: 'ware_velvet_gloves',
        name: 'Luvas de Veludo Azul',
        price: 9,
        category: 'Acessório',
        description: 'Par costurado à mão para caminhar pelas noites das vielas.',
        reaction: 'Macias e firmes, costuradas ponto a ponto.',
      },
      {
        id: 'ware_golden_spool',
        name: 'Carretel de Fio Dourado',
        price: 4,
        category: 'Armarinho',
        description: 'Linha resistente tingida com açafrão e brilho sutil.',
        reaction: 'Com esse fio tecemos os estandartes das muralhas!',
      },
    ],
  },
  shop_books: {
    id: 'shop_books',
    name: 'Tenda Listrada — Crônicas & Mapas',
    subtitle: 'Registros antigos, pergaminhos das vielas e provisões',
    merchantName: 'Escriba Otávio',
    merchantRole: 'Mercador da Tenda Vermelha e Creme',
    greeting:
      'Pois não, viajante. Aproxima-se. Tenho comigo registros que não se acham fácil por aí.',
    accentHex: '#c76e56',
    wares: [
      {
        id: 'ware_castle_map',
        name: 'Pergaminho da Praça & Vielas',
        price: 6,
        category: 'Cartografia',
        description: 'Mapa traçado a nanquim ligando o portão norte às três saídas sombreadas.',
        reaction: 'Preste atenção nas três vielas nas bordas antes de escolher um rumo.',
      },
      {
        id: 'ware_valemont_chronicle',
        name: 'Crônicas do Portão Branco',
        price: 9,
        category: 'Literatura',
        description: 'Volume encadernado em couro sobre viajantes lançados pela luz.',
        reaction: 'Há décadas ninguém surgia diretamente pelo arco da muralha norte.',
      },
      {
        id: 'ware_brass_quill',
        name: 'Pena de Escrita Real',
        price: 5,
        category: 'Caligrafia',
        description: 'Pena aparada com ponteira de latão para suas próprias anotações.',
        reaction: 'Útil para quem não deixa nenhum detalhe escapar.',
      },
    ],
  },
  shop_blacksmith: {
    id: 'shop_blacksmith',
    name: 'Forja & Espadas da Tenda Rubra',
    subtitle: 'Bigorna em brasa, lâminas temperadas e ferragens',
    merchantName: 'Ferreiro Breno',
    merchantRole: 'Mestre da Bigorna',
    greeting: 'Opa, como é que eu posso te ajudar hoje?',
    accentHex: '#d96b38',
    wares: [
      {
        id: 'ware_crest_pin',
        name: 'Broche da Guarda da Muralha',
        price: 8,
        category: 'Insígnia',
        description: 'Emblema de ferro batido que abre passagem respeitada entre mercadores.',
        reaction: 'Ferro temperado na brasa certa. Impede olhares desconfiados.',
      },
      {
        id: 'ware_lantern_hook',
        name: 'Gancho de Latão Forjado',
        price: 5,
        category: 'Ferragem',
        description: 'Engate firme de ferro para prender sua lanterna ao cinto.',
        reaction: 'Simples e resistente — não solta nem em corrida pelas pedras.',
      },
      {
        id: 'ware_horseshoe_charm',
        name: 'Ferradura da Boa Sorte',
        price: 7,
        category: 'Amuleto',
        description: 'Miniatura polida segundo a tradição dos viajantes do mercado.',
        reaction: 'Que proteja seus passos em qualquer viela sombreada.',
      },
    ],
  },
};

export function createPlazaProps(): PropEntity[] {
  return [
    // Central carved stone fountain + terracotta amphoras (tight footprint leaving wide walkways)
    {
      id: 'plaza_fountain',
      kind: 'plaza_fountain',
      x: 2722,
      y: 72,
      w: 154,
      h: 132,
      sortY: 192,
      solid: true,
      collider: { x: 2724, y: 122, w: 148, h: 74 },
      interactableId: 'plaza_fountain',
    },
    {
      id: 'plaza_fountain_jars',
      kind: 'crate',
      x: 2838,
      y: 172,
      w: 42,
      h: 30,
      sortY: 206,
      solid: true,
      // Hugs the twin terracotta amphora bases tightly so the cobblestone alley to the right stays wide open
      collider: { x: 2838, y: 174, w: 40, h: 26 },
    },

    // Upper-left castle wall & tight individual stall footprints
    {
      id: 'plaza_upper_left_wall',
      kind: 'plaza_shop',
      x: 2320,
      y: -142,
      w: 428,
      h: 108,
      sortY: -34,
      solid: true,
      collider: { x: 2320, y: -142, w: 428, h: 108 },
    },
    {
      id: 'plaza_far_left_facade',
      kind: 'plaza_shop',
      x: 2320,
      y: -142,
      w: 84,
      h: 228,
      sortY: 86,
      solid: true,
      collider: { x: 2320, y: -142, w: 84, h: 228 },
    },
    {
      id: 'plaza_far_left_gatepost',
      kind: 'plaza_shop',
      x: 2320,
      y: 58,
      w: 54,
      h: 78,
      sortY: 136,
      solid: true,
      collider: { x: 2320, y: 58, w: 54, h: 78 },
    },
    {
      id: 'plaza_upper_left_orange_stall',
      kind: 'plaza_shop',
      x: 2402,
      y: -26,
      w: 78,
      h: 108,
      sortY: 82,
      solid: true,
      collider: { x: 2404, y: -26, w: 74, h: 106 },
    },
    {
      id: 'plaza_upper_left_pink_tent',
      kind: 'plaza_shop',
      x: 2436,
      y: -62,
      w: 102,
      h: 104,
      sortY: 42,
      solid: true,
      collider: { x: 2440, y: -24, w: 96, h: 66 },
    },
    {
      id: 'plaza_upper_left_row',
      kind: 'plaza_shop',
      x: 2540,
      y: -84,
      w: 194,
      h: 120,
      sortY: 36,
      solid: true,
      // Covers upper-left butcher stall, barrel & flower bush beside the north archway
      collider: { x: 2550, y: -26, w: 182, h: 60 },
    },

    // Upper-right castle wall & tight individual stall footprints
    {
      id: 'plaza_upper_right_wall',
      kind: 'plaza_shop',
      x: 2852,
      y: -142,
      w: 428,
      h: 108,
      sortY: -34,
      solid: true,
      collider: { x: 2852, y: -142, w: 428, h: 108 },
    },
    {
      id: 'plaza_upper_right_row',
      kind: 'plaza_shop',
      x: 2868,
      y: -82,
      w: 174,
      h: 118,
      sortY: 34,
      solid: true,
      // Covers flower bush, barrel & red/white tailor stall counter cleanly
      collider: { x: 2868, y: -28, w: 172, h: 62 },
      interactableId: 'shop_tailor',
    },
    {
      id: 'plaza_upper_right_green_stall',
      kind: 'plaza_shop',
      x: 3048,
      y: -56,
      w: 114,
      h: 106,
      sortY: 48,
      solid: true,
      collider: { x: 3054, y: -20, w: 104, h: 66 },
    },
    {
      id: 'plaza_far_right_facade',
      kind: 'plaza_shop',
      x: 3228,
      y: -34,
      w: 52,
      h: 170,
      sortY: 136,
      solid: true,
      collider: { x: 3228, y: -34, w: 52, h: 170 },
    },
    {
      id: 'plaza_far_right_orange_cart',
      kind: 'plaza_shop',
      x: 3154,
      y: -26,
      w: 84,
      h: 88,
      sortY: 62,
      solid: true,
      // Upper diagonal orange fruit stall body (keeps diagonal cobblestone lane below-left wide open)
      collider: { x: 3156, y: -26, w: 82, h: 86 },
    },
    {
      id: 'plaza_far_right_lantern_bush',
      kind: 'crate',
      x: 3196,
      y: 60,
      w: 42,
      h: 44,
      sortY: 104,
      solid: true,
      // Tight footprint around the lantern flower bush & lower stall corner beside the east pillar
      collider: { x: 3196, y: 60, w: 42, h: 44 },
    },

    // Left Island Market Cluster (blue conical tent, left barrels, green bakery stall, potion shelf & forward Mage)
    {
      id: 'plaza_left_blue_tent',
      kind: 'plaza_shop',
      x: 2436,
      y: 74,
      w: 130,
      h: 146,
      sortY: 210,
      solid: true,
      collider: { x: 2444, y: 144, w: 118, h: 72 },
    },
    {
      id: 'plaza_left_barrels_upper',
      kind: 'crate',
      x: 2422,
      y: 156,
      w: 26,
      h: 24,
      sortY: 180,
      solid: true,
      // Upper barrel tucked cleanly beside the blue tent canvas (stepped non-boxy perimeter)
      collider: { x: 2422, y: 158, w: 26, h: 22 },
    },
    {
      id: 'plaza_left_barrels_lower',
      kind: 'crate',
      x: 2410,
      y: 176,
      w: 34,
      h: 36,
      sortY: 212,
      solid: true,
      // Lower wooden barrels & small bucket blocking walk-over while keeping outer bricks clear
      collider: { x: 2410, y: 178, w: 34, h: 34 },
    },
    {
      id: 'shop_bakery_cloth_rack',
      kind: 'crate',
      x: 2426,
      y: 216,
      w: 56,
      h: 74,
      sortY: 288,
      solid: true,
      // Covers the colorful fabric-bolt rack & front red-apple basket on the left side of the green stall
      collider: { x: 2426, y: 216, w: 56, h: 74 },
    },
    {
      id: 'shop_bakery',
      kind: 'plaza_shop',
      x: 2432,
      y: 176,
      w: 204,
      h: 116,
      sortY: 286,
      solid: true,
      variant: 0,
      // Covers full olive-green roof & front counter so player cannot step onto the awning
      collider: { x: 2444, y: 184, w: 168, h: 102 },
      interactableId: 'shop_bakery',
    },
    {
      id: 'shop_bakery_baskets',
      kind: 'crate',
      x: 2602,
      y: 214,
      w: 38,
      h: 76,
      sortY: 288,
      solid: true,
      // Covers the fabric bolts & all three orange-apple baskets on the right side of the green stall
      collider: { x: 2602, y: 214, w: 38, h: 76 },
    },
    {
      id: 'shop_alchemy',
      kind: 'plaza_shop',
      x: 2556,
      y: 72,
      w: 110,
      h: 112,
      sortY: 178,
      solid: true,
      variant: 3,
      // Hugs wooden potion shelf posts tightly (right post ends at x=2661)
      collider: { x: 2562, y: 102, w: 99, h: 74 },
      interactableId: 'shop_alchemy',
    },
    {
      id: 'shop_alchemy_barrel',
      kind: 'crate',
      x: 2661,
      y: 124,
      w: 22,
      h: 34,
      sortY: 158,
      solid: true,
      // Small wooden barrel right beside the potion shelf (without blocking open bricks above it)
      collider: { x: 2661, y: 126, w: 20, h: 30 },
    },
    {
      id: 'shop_alchemy_mage',
      kind: 'plaza_shop',
      x: 2608,
      y: 162,
      w: 58,
      h: 48,
      sortY: 206,
      solid: true,
      // Wraps bubbling cauldron (2624,206) & Mage (2650,198) while keeping 60px+ fountain corridor
      collider: { x: 2610, y: 186, w: 54, h: 24 },
      interactableId: 'shop_alchemy',
    },

    // Right Island Market Cluster (red & beige tents, guy-rope stand, striped scribe stall, blacksmith forge & anvil)
    {
      id: 'plaza_right_tents',
      kind: 'plaza_shop',
      x: 2910,
      y: 74,
      w: 236,
      h: 118,
      sortY: 190,
      solid: true,
      // Stops cleanly at the beige tent canvas edge (x=3144) so the northeast cobblestone corridor to the East Exit is wide open
      collider: { x: 2918, y: 114, w: 226, h: 74 },
    },
    {
      id: 'plaza_right_tent_post',
      kind: 'crate',
      x: 3150,
      y: 168,
      w: 24,
      h: 58,
      sortY: 226,
      solid: true,
      // Tight footprint strictly on the wooden guy-rope support post (leaves 52px+ open cobblestones all around to the East Exit)
      collider: { x: 3150, y: 168, w: 24, h: 58 },
    },
    {
      id: 'shop_books',
      kind: 'plaza_shop',
      x: 2910,
      y: 184,
      w: 132,
      h: 114,
      sortY: 296,
      solid: true,
      variant: 5,
      // Tightly hugs the striped scribe stall counter & roof, opening a 36px cobblestone lane beside the fountain jars
      collider: { x: 2914, y: 194, w: 126, h: 100 },
      interactableId: 'shop_books',
    },
    {
      id: 'shop_books_baskets',
      kind: 'crate',
      x: 2894,
      y: 254,
      w: 24,
      h: 38,
      sortY: 292,
      solid: true,
      // Covers the pair of fruit baskets at the lower-left corner of the striped stall without blocking the upper lane
      collider: { x: 2894, y: 254, w: 24, h: 38 },
    },
    {
      id: 'shop_blacksmith',
      kind: 'plaza_shop',
      x: 3036,
      y: 148,
      w: 148,
      h: 150,
      sortY: 262,
      solid: true,
      variant: 1,
      // Main forge tent, anvil, blacksmith & left-front fence post (ends at x=3136 where fence slopes up-right)
      collider: { x: 3040, y: 182, w: 96, h: 112 },
      interactableId: 'shop_blacksmith',
    },
    {
      id: 'shop_blacksmith_fence_mid',
      kind: 'crate',
      x: 3136,
      y: 182,
      w: 24,
      h: 94,
      sortY: 276,
      solid: true,
      // Middle stepped segment following the blacksmith's diagonal wooden fence slope
      collider: { x: 3136, y: 182, w: 24, h: 94 },
    },
    {
      id: 'shop_blacksmith_fence_end',
      kind: 'crate',
      x: 3160,
      y: 182,
      w: 20,
      h: 80,
      sortY: 262,
      solid: true,
      // Far-right stepped segment of the blacksmith's diagonal wooden fence (keeps cobblestones below wide open!)
      collider: { x: 3160, y: 182, w: 20, h: 80 },
    },

    // South perimeter corner flower bushes & stone battlement pillars (keeps feet cleanly on cobblestones)
    {
      id: 'plaza_west_lower_bush',
      kind: 'crate',
      x: 2320,
      y: 204,
      w: 54,
      h: 58,
      sortY: 262,
      solid: true,
      collider: { x: 2320, y: 204, w: 54, h: 58 },
    },
    {
      id: 'plaza_sw_corner_bush',
      kind: 'crate',
      x: 2320,
      y: 300,
      w: 72,
      h: 56,
      sortY: 356,
      solid: true,
      collider: { x: 2320, y: 300, w: 72, h: 56 },
    },
    {
      id: 'plaza_east_lower_bush',
      kind: 'crate',
      x: 3226,
      y: 204,
      w: 54,
      h: 58,
      sortY: 262,
      solid: true,
      collider: { x: 3226, y: 204, w: 54, h: 58 },
    },
    {
      id: 'plaza_se_corner_bush',
      kind: 'crate',
      x: 3208,
      y: 300,
      w: 72,
      h: 56,
      sortY: 356,
      solid: true,
      collider: { x: 3208, y: 300, w: 72, h: 56 },
    },
    {
      id: 'plaza_south_pillar_1',
      kind: 'plaza_shop',
      x: 2394,
      y: 322,
      w: 54,
      h: 76,
      sortY: 398,
      solid: true,
      collider: { x: 2394, y: 322, w: 54, h: 76 },
    },
    {
      id: 'plaza_south_pillar_2',
      kind: 'plaza_shop',
      x: 2628,
      y: 322,
      w: 52,
      h: 76,
      sortY: 398,
      solid: true,
      collider: { x: 2628, y: 322, w: 52, h: 76 },
    },
    {
      id: 'plaza_south_pillar_3',
      kind: 'plaza_shop',
      x: 2920,
      y: 322,
      w: 52,
      h: 76,
      sortY: 398,
      solid: true,
      collider: { x: 2920, y: 322, w: 52, h: 76 },
    },
    {
      id: 'plaza_south_pillar_4',
      kind: 'plaza_shop',
      x: 3158,
      y: 322,
      w: 52,
      h: 76,
      sortY: 398,
      solid: true,
      collider: { x: 3158, y: 322, w: 52, h: 76 },
    },
  ];
}

export function createPlazaInteractables(): Interactable[] {
  return [
    {
      id: 'shop_bakery',
      label: 'Falar com o Mercador da Tenda Verde',
      x: 2538,
      y: 296,
      cueX: 2562,
      cueY: 226,
      radius: 72,
      hitBox: { x: 2472, y: 192, w: 156, h: 100 },
      kind: 'plaza_shop',
    },
    {
      id: 'shop_alchemy',
      label: 'Falar com o Mago das Poções',
      x: 2642,
      y: 206,
      cueX: 2674,
      cueY: 168,
      radius: 72,
      hitBox: { x: 2562, y: 80, w: 116, h: 136 },
      kind: 'plaza_shop',
    },
    {
      id: 'shop_tailor',
      label: 'Falar na Tenda Branca e Vermelha',
      x: 2966,
      y: 44,
      cueX: 2990,
      cueY: -32,
      radius: 74,
      hitBox: { x: 2902, y: -76, w: 136, h: 118 },
      kind: 'plaza_shop',
    },
    {
      id: 'shop_books',
      label: 'Falar com o Mercador da Tenda Listrada',
      x: 2968,
      y: 300,
      cueX: 2992,
      cueY: 230,
      radius: 70,
      hitBox: { x: 2898, y: 186, w: 128, h: 112 },
      kind: 'plaza_shop',
    },
    {
      id: 'shop_blacksmith',
      label: 'Falar com o Ferreiro na Bigorna',
      x: 3098,
      y: 300,
      cueX: 3122,
      cueY: 244,
      radius: 74,
      hitBox: { x: 3040, y: 162, w: 140, h: 136 },
      kind: 'plaza_shop',
    },
    {
      id: 'plaza_fountain',
      label: 'Observar a Fonte Central de Pedra',
      x: 2798,
      y: 160,
      cueX: 2798,
      cueY: 110,
      radius: 92,
      hitBox: { x: 2722, y: 82, w: 154, h: 122 },
      kind: 'plaza_fountain',
      examineText:
        'A água turquesa da fonte brilha sob o sol da praça enquanto pequenas gotas cortam o ar.',
    },
    {
      id: 'plaza_gateway',
      label: 'Olhar para o Grande Portão em Arco',
      x: 2800,
      y: -24,
      cueX: 2800,
      cueY: -66,
      radius: 68,
      hitBox: { x: 2740, y: -120, w: 120, h: 96 },
      kind: 'plaza_gateway',
      examineText:
        'Além do grande arco de pedra não há mais corredor algum — apenas um campo aberto se estende ao longe sob a claridade do dia.',
    },
  ];
}

export function clampPlazaPlayerPosition(x: number, y: number): Vec2 {
  const minMainX = PLAZA_MAP_X + 34; // 2354
  const maxMainX = PLAZA_MAP_X + PLAZA_MAP_W - 34; // 3246
  const minMainY = PLAZA_MAP_Y + 116; // -26
  // Stops player feet cleanly on the cobblestones north of the south stone wall & all 4 battlement pillars
  const maxMainY = PLAZA_MAP_Y + PLAZA_MAP_H - 84; // 314

  // Open brick exit lanes directly below the left & right golden fleur-de-lis stone pillars
  const inWestMouth = y >= 134 && y <= 186;
  const inEastMouth = y >= 134 && y <= 186;

  const effMinX = inWestMouth ? PLAZA_MAP_X + 12 : minMainX;
  const effMaxX = inEastMouth ? PLAZA_MAP_X + PLAZA_MAP_W - 12 : maxMainX;

  return {
    x: Math.max(effMinX, Math.min(effMaxX, x)),
    y: Math.max(minMainY, Math.min(maxMainY, y)),
  };
}

/** Walking townspeople removed — plaza now houses bespoke stationary booth/craft NPCs only */
export function createInitialPlazaNpcs(): PlazaNpc[] {
  return [];
}

// ============================================================================
// West Medieval Street ("Rua Medieval — Ala Oeste") connected via West Golden Exit
// ============================================================================
export const WEST_STREET_MAP_W = 960;
export const WEST_STREET_MAP_H = 540;
export const WEST_STREET_CENTER_X = 4800;
export const WEST_STREET_CENTER_Y = 270;
export const WEST_STREET_MAP_X = WEST_STREET_CENTER_X - WEST_STREET_MAP_W / 2; // 4320
export const WEST_STREET_MAP_Y = WEST_STREET_CENTER_Y - WEST_STREET_MAP_H / 2; // 0

export const WEST_STREET_SPAWN_X = WEST_STREET_MAP_X + WEST_STREET_MAP_W - 62; // 5218
export const WEST_STREET_SPAWN_WEST_X = WEST_STREET_MAP_X + 62; // 4382
export const WEST_STREET_SPAWN_Y = 278;

export function createWestStreetInteractables(): Interactable[] {
  return [];
}

export function clampWestStreetPlayerPosition(x: number, y: number): Vec2 {
  const minX = WEST_STREET_MAP_X + 10;
  const maxX = WEST_STREET_MAP_X + WEST_STREET_MAP_W - 10;
  // Wide cobblestone street & stone sidewalks between north facades (py=194) and south roof eaves (py=364)
  const minY = WEST_STREET_MAP_Y + 204;
  const maxY = WEST_STREET_MAP_Y + 358;
  return {
    x: Math.max(minX, Math.min(maxX, x)),
    y: Math.max(minY, Math.min(maxY, y)),
  };
}

// ============================================================================
// West Medieval Street Segment 2 ("Rua Medieval — Curva do Mercado")
// Continues directly west from west_street and bends 90 degrees northward
// ============================================================================
export const WEST_STREET_2_MAP_W = 960;
export const WEST_STREET_2_MAP_H = 540;
export const WEST_STREET_2_CENTER_X = 6480;
export const WEST_STREET_2_CENTER_Y = 270;
export const WEST_STREET_2_MAP_X = WEST_STREET_2_CENTER_X - WEST_STREET_2_MAP_W / 2; // 6000
export const WEST_STREET_2_MAP_Y = WEST_STREET_2_CENTER_Y - WEST_STREET_2_MAP_H / 2; // 0

export const WEST_STREET_2_SPAWN_EAST_X = WEST_STREET_2_MAP_X + WEST_STREET_2_MAP_W - 62; // 6898
export const WEST_STREET_2_SPAWN_EAST_Y = 278;
export const WEST_STREET_2_SPAWN_NORTH_X = WEST_STREET_2_MAP_X + 132; // 6132
export const WEST_STREET_2_SPAWN_NORTH_Y = 64;

export function clampWestStreet2PlayerPosition(x: number, y: number): Vec2 {
  let lx = Math.max(72, Math.min(WEST_STREET_2_MAP_W - 10, x - WEST_STREET_2_MAP_X));
  let ly = Math.max(10, Math.min(358, y - WEST_STREET_2_MAP_Y));

  // 1. Outer South-West bend curve (keeps feet smoothly inside the curved stone curb)
  const outerCx = 176;
  const outerCy = 254;
  const outerR = 104;
  if (lx < outerCx && ly > outerCy) {
    const dx = lx - outerCx;
    const dy = ly - outerCy;
    const dist = Math.hypot(dx, dy);
    if (dist > outerR) {
      lx = outerCx + (dx / dist) * outerR;
      ly = outerCy + (dy / dist) * outerR;
    }
  }

  // 2. Inner North-East market block (barrels, fruit stall, lantern arch & houses) + curved inner curb
  const innerRightX = 190;
  const innerTopY = 204;
  const innerCx = 214;
  const innerCy = 180;
  const innerR = 24;

  if (lx > innerRightX && ly < innerTopY) {
    if (lx < innerCx && ly > innerCy) {
      const dx = lx - innerCx;
      const dy = ly - innerCy;
      const dist = Math.hypot(dx, dy);
      if (dist < innerR) {
        if (dist < 0.001) {
          lx = innerRightX;
          ly = innerTopY;
        } else {
          lx = innerCx + (dx / dist) * innerR;
          ly = innerCy + (dy / dist) * innerR;
        }
      }
    } else {
      const penLeft = lx - innerRightX;
      const penDown = innerTopY - ly;
      if (penLeft < penDown) {
        lx = innerRightX;
      } else {
        ly = innerTopY;
      }
    }
  }

  return {
    x: WEST_STREET_2_MAP_X + lx,
    y: WEST_STREET_2_MAP_Y + ly,
  };
}

// ============================================================================
// Castle Bridge ("Ponte do Castelo") connected via North Road of west_street_2
// ============================================================================
export const CASTLE_BRIDGE_MAP_W = 960;
export const CASTLE_BRIDGE_MAP_H = 540;
export const CASTLE_BRIDGE_CENTER_X = 8000;
export const CASTLE_BRIDGE_CENTER_Y = 270;
export const CASTLE_BRIDGE_MAP_X = CASTLE_BRIDGE_CENTER_X - CASTLE_BRIDGE_MAP_W / 2; // 7520
export const CASTLE_BRIDGE_MAP_Y = CASTLE_BRIDGE_CENTER_Y - CASTLE_BRIDGE_MAP_H / 2; // 0

export const CASTLE_BRIDGE_SPAWN_SOUTH_X = CASTLE_BRIDGE_CENTER_X; // 8000
export const CASTLE_BRIDGE_SPAWN_SOUTH_Y = CASTLE_BRIDGE_MAP_Y + CASTLE_BRIDGE_MAP_H - 54; // 486
export const CASTLE_BRIDGE_SPAWN_NORTH_X = CASTLE_BRIDGE_CENTER_X; // 8000
export const CASTLE_BRIDGE_SPAWN_NORTH_Y = CASTLE_BRIDGE_MAP_Y + 206; // 206 (just outside portcullis)

export function clampCastleBridgePlayerPosition(x: number, y: number): Vec2 {
  let lx = x - CASTLE_BRIDGE_MAP_X;
  let ly = Math.max(152, Math.min(CASTLE_BRIDGE_MAP_H - 10, y - CASTLE_BRIDGE_MAP_Y));

  // Inside shaded castle archway mouth up to the iron portcullis (y = 152..202)
  const gateMinX = 436;
  const gateMaxX = 524;

  // Outside the gate opening, the castle masonry walls stop the player at y = 202
  if (ly < 202 && (lx < gateMinX || lx > gateMaxX)) {
    if (lx < gateMinX) {
      const penX = gateMinX - lx;
      const penY = 202 - ly;
      if (penX < penY) {
        lx = gateMinX;
      } else {
        ly = 202;
      }
    } else {
      const penX = lx - gateMaxX;
      const penY = 202 - ly;
      if (penX < penY) {
        lx = gateMaxX;
      } else {
        ly = 202;
      }
    }
  }

  // Perspective-tapered cobblestone bridge deck between stone parapets:
  // At y=540 (south): x in [354, 606]; at y=200 (north bridgehead): x in [380, 580]
  if (ly >= 202) {
    const t = Math.max(0, Math.min(1, (ly - 200) / 340));
    const minX = 380 - t * 26;
    const maxX = 580 + t * 26;
    lx = Math.max(minX, Math.min(maxX, lx));
  } else {
    lx = Math.max(gateMinX, Math.min(gateMaxX, lx));
  }

  return {
    x: CASTLE_BRIDGE_MAP_X + lx,
    y: CASTLE_BRIDGE_MAP_Y + ly,
  };
}

// ============================================================================
// Castle Training Courtyard ("Pátio de Treinamento") inside the Castle Gate
// ============================================================================
export const CASTLE_COURTYARD_MAP_W = 960;
export const CASTLE_COURTYARD_MAP_H = 540;
export const CASTLE_COURTYARD_CENTER_X = 9600;
export const CASTLE_COURTYARD_CENTER_Y = 270;
export const CASTLE_COURTYARD_MAP_X = CASTLE_COURTYARD_CENTER_X - CASTLE_COURTYARD_MAP_W / 2; // 9120
export const CASTLE_COURTYARD_MAP_Y = CASTLE_COURTYARD_CENTER_Y - CASTLE_COURTYARD_MAP_H / 2; // 0

export const CASTLE_COURTYARD_SPAWN_SOUTH_X = CASTLE_COURTYARD_CENTER_X; // 9600
export const CASTLE_COURTYARD_SPAWN_SOUTH_Y = CASTLE_COURTYARD_MAP_Y + CASTLE_COURTYARD_MAP_H - 64; // 476
export const CASTLE_COURTYARD_SPAWN_NORTH_X = CASTLE_COURTYARD_CENTER_X; // 9600
export const CASTLE_COURTYARD_SPAWN_NORTH_Y = CASTLE_COURTYARD_MAP_Y + 190; // 190 (just outside castle hall doorway)

export interface CourtyardObstacleRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Solid props & stationary guard training stations inside the Castle Training Courtyard (world coords) */
export const CASTLE_COURTYARD_COLLIDERS: CourtyardObstacleRect[] = [
  // North corner crates, barrels, armor statues & archway pedestals
  { x: CASTLE_COURTYARD_MAP_X + 34, y: 148, w: 120, h: 32 },
  { x: CASTLE_COURTYARD_MAP_X + 188, y: 152, w: 42, h: 24 },
  { x: CASTLE_COURTYARD_MAP_X + 312, y: 152, w: 80, h: 26 },
  { x: CASTLE_COURTYARD_MAP_X + 568, y: 152, w: 80, h: 26 },
  { x: CASTLE_COURTYARD_MAP_X + 730, y: 152, w: 42, h: 24 },
  { x: CASTLE_COURTYARD_MAP_X + 806, y: 148, w: 120, h: 32 },

  // Left dirt pit training equipment: weapon rack, wooden dummy, archery target, tent & barrel
  { x: CASTLE_COURTYARD_MAP_X + 90, y: 234, w: 50, h: 34 },
  { x: CASTLE_COURTYARD_MAP_X + 160, y: 262, w: 30, h: 28 },
  { x: CASTLE_COURTYARD_MAP_X + 226, y: 246, w: 32, h: 30 },
  { x: CASTLE_COURTYARD_MAP_X + 32, y: 308, w: 54, h: 92 },
  { x: CASTLE_COURTYARD_MAP_X + 84, y: 332, w: 34, h: 36 },

  // Right dirt pit training equipment: wooden dummy, archery target, weapon rack, tent & barrel
  { x: CASTLE_COURTYARD_MAP_X + 702, y: 250, w: 30, h: 28 },
  { x: CASTLE_COURTYARD_MAP_X + 774, y: 264, w: 32, h: 30 },
  { x: CASTLE_COURTYARD_MAP_X + 822, y: 234, w: 50, h: 34 },
  { x: CASTLE_COURTYARD_MAP_X + 874, y: 308, w: 54, h: 92 },
  { x: CASTLE_COURTYARD_MAP_X + 842, y: 332, w: 34, h: 36 },

  // Lower bridgehead banners & stone lantern pedestals flanking the south bridge entrance
  { x: CASTLE_COURTYARD_MAP_X + 306, y: 416, w: 98, h: 30 },
  { x: CASTLE_COURTYARD_MAP_X + 556, y: 416, w: 98, h: 30 },

  // Royal Guard training stations (tight foot footprints matching exact combat stances)
  // Left-center sword sparring pair
  { x: CASTLE_COURTYARD_MAP_X + 318, y: 304, w: 64, h: 24 },
  // Upper-right sword sparring pair
  { x: CASTLE_COURTYARD_MAP_X + 560, y: 210, w: 64, h: 24 },
  // Left & Right dummy swordsmen
  { x: CASTLE_COURTYARD_MAP_X + 134, y: 278, w: 26, h: 20 },
  { x: CASTLE_COURTYARD_MAP_X + 677, y: 266, w: 26, h: 20 },
  // Left & Right archers
  { x: CASTLE_COURTYARD_MAP_X + 136, y: 332, w: 26, h: 20 },
  { x: CASTLE_COURTYARD_MAP_X + 692, y: 330, w: 26, h: 20 },
  // Upper-left & Lower-right conversing guard pairs
  { x: CASTLE_COURTYARD_MAP_X + 292, y: 188, w: 62, h: 22 },
  { x: CASTLE_COURTYARD_MAP_X + 574, y: 352, w: 62, h: 22 },
];

export function clampCastleCourtyardPlayerPosition(x: number, y: number): Vec2 {
  let lx = x - CASTLE_COURTYARD_MAP_X;
  let ly = y - CASTLE_COURTYARD_MAP_Y;

  const minMainX = 46;
  const maxMainX = CASTLE_COURTYARD_MAP_W - 46; // 914
  const minMainY = 172;
  const maxMainY = 432;

  // North arched doorway threshold (x in [450, 510], y up to 142)
  const inNorthDoor = lx >= 448 && lx <= 512;
  // South bridge entrance channel (x in [418, 542], y down to 530)
  const inSouthBridge = lx >= 418 && lx <= 542;

  // Clamp outer bounds first
  lx = Math.max(minMainX, Math.min(maxMainX, lx));
  ly = Math.max(inNorthDoor ? 142 : minMainY, Math.min(inSouthBridge ? 530 : maxMainY, ly));

  // If player is inside the south bridge channel below the parapet line, keep within bridge piers
  if (ly > maxMainY) {
    if (lx < 418) {
      const penX = 418 - lx;
      const penY = ly - maxMainY;
      if (penX < penY) {
        lx = 418;
      } else {
        ly = maxMainY;
      }
    } else if (lx > 542) {
      const penX = lx - 542;
      const penY = ly - maxMainY;
      if (penX < penY) {
        lx = 542;
      } else {
        ly = maxMainY;
      }
    }
  }

  // If player steps slightly into the north archway steps, keep within arch jambs
  if (ly < minMainY) {
    if (lx < 450) {
      const penX = 450 - lx;
      const penY = minMainY - ly;
      if (penX < penY) {
        lx = 450;
      } else {
        ly = minMainY;
      }
    } else if (lx > 510) {
      const penX = lx - 510;
      const penY = minMainY - ly;
      if (penX < penY) {
        lx = 510;
      } else {
        ly = minMainY;
      }
    }
  }

  return {
    x: CASTLE_COURTYARD_MAP_X + lx,
    y: CASTLE_COURTYARD_MAP_Y + ly,
  };
}

// ============================================================================
// East Medieval Street ("Rua Medieval — Ala Leste") connected via East Golden Exit
// ============================================================================
export const EAST_STREET_MAP_W = 960;
export const EAST_STREET_MAP_H = 540;
export const EAST_STREET_CENTER_X = 18000;
export const EAST_STREET_CENTER_Y = 270;
export const EAST_STREET_MAP_X = EAST_STREET_CENTER_X - EAST_STREET_MAP_W / 2; // 17520
export const EAST_STREET_MAP_Y = EAST_STREET_CENTER_Y - EAST_STREET_MAP_H / 2; // 0

export const EAST_STREET_SPAWN_WEST_X = EAST_STREET_MAP_X + 62; // 17582
export const EAST_STREET_SPAWN_Y = 320;

export function clampEastStreetPlayerPosition(x: number, y: number): Vec2 {
  let lx = Math.max(10, Math.min(EAST_STREET_MAP_W - 10, x - EAST_STREET_MAP_X));
  let ly = Math.max(246, Math.min(432, y - EAST_STREET_MAP_Y));

  // Curved east cobblestone cul-de-sac keeps feet cleanly inside the rounded stone curb
  const culCx = 824;
  const culCy = 326;
  const culR = 72;
  if (lx > culCx) {
    const dx = lx - culCx;
    const dy = ly - culCy;
    const dist = Math.hypot(dx, dy);
    if (dist > culR) {
      lx = culCx + (dx / dist) * culR;
      ly = culCy + (dy / dist) * culR;
    }
  }

  // Keep south sidewalk clear of the south-east stone corner pillar & garden wall
  if (lx > 804 && ly > 398) {
    const penLeft = lx - 804;
    const penUp = ly - 398;
    if (penLeft < penUp) {
      lx = 804;
    } else {
      ly = 398;
    }
  }

  return {
    x: EAST_STREET_MAP_X + lx,
    y: EAST_STREET_MAP_Y + ly,
  };
}


