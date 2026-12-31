export type CardCategory = "common-equipment" | "epic-equipment" | "pet" | "hero";

export interface Card {
  id: string;
  name: string;
  category: CardCategory;
  hero?: string;
  description: string;
  descriptionPt: string;
  wikiUrl: string;
  imageUrl: string;
}

function wiki(page: string): string {
  return `https://clashofclans.fandom.com/wiki/${page.replace(/ /g, "_")}`;
}

function icon(path: string): string {
  return `https://static.wikia.nocookie.net/clashofclans/images/${path}/revision/latest/scale-to-width-down/240`;
}

export const CATEGORY_META: Record<
  CardCategory,
  { short: string; shortPt: string; color: string; glow: string; icon: string }
> = {
  "common-equipment": { short: "Common Equipment", shortPt: "Equipamento Comum", color: "#38A3F1", glow: "rgba(56, 163, 241, 0.45)", icon: "🛡️" },
  "epic-equipment": { short: "Epic Equipment", shortPt: "Equipamento Épico", color: "#B45CF5", glow: "rgba(180, 92, 245, 0.45)", icon: "🔮" },
  pet: { short: "Pets", shortPt: "Mascotes", color: "#2FC47C", glow: "rgba(47, 196, 124, 0.45)", icon: "🐾" },
  hero: { short: "Heroes", shortPt: "Heróis", color: "#F5A623", glow: "rgba(245, 166, 35, 0.45)", icon: "👑" },
};

export const CARDS: Card[] = [
  // --- COMMON EQUIPMENT (24) ---
  { id: "barbarian-puppet", name: "Barbarian Puppet", category: "common-equipment", hero: "Barbarian King", description: "Summons a pack of raged Barbarians.", descriptionPt: "Invoca um bando de Bárbaros enfurecidos.", wikiUrl: wiki("Barbarian Puppet"), imageUrl: icon("9/96/Barbarian_Puppet.png") },
  { id: "rage-vial", name: "Rage Vial", category: "common-equipment", hero: "Barbarian King", description: "Casts Rage on the Barbarian King.", descriptionPt: "Lança Fúria no Rei Bárbaro.", wikiUrl: wiki("Rage Vial"), imageUrl: icon("8/89/Rage_Vial.png") },
  { id: "earthquake-boots", name: "Earthquake Boots", category: "common-equipment", hero: "Barbarian King", description: "Causes a powerful earthquake that destroys Walls and damages buildings.", descriptionPt: "Causa um terremoto poderoso que destrói Muros e danifica construções.", wikiUrl: wiki("Earthquake Boots"), imageUrl: icon("4/4b/Earthquake_Boots.png") },
  { id: "vampstache", name: "Vampstache", category: "common-equipment", hero: "Barbarian King", description: "Every time the Barbarian King attacks, he heals himself.", descriptionPt: "O Rei Bárbaro se cura a cada ataque.", wikiUrl: wiki("Vampstache"), imageUrl: icon("6/6d/Vampstache.png") },
  { id: "archer-puppet", name: "Archer Puppet", category: "common-equipment", hero: "Archer Queen", description: "Summons a gang of invisible Archers.", descriptionPt: "Invoca um grupo de Arqueiras invisíveis.", wikiUrl: wiki("Archer Puppet"), imageUrl: icon("d/d4/Archer_Puppet.png") },
  { id: "invisibility-vial", name: "Invisibility Vial", category: "common-equipment", hero: "Archer Queen", description: "Turns the Queen invisible and gives her stronger attacks.", descriptionPt: "Deixa a Rainha invisível e com ataques mais fortes.", wikiUrl: wiki("Invisibility Vial"), imageUrl: icon("0/08/Invisibility_Vial.png") },
  { id: "giant-arrow", name: "Giant Arrow", category: "common-equipment", hero: "Archer Queen", description: "Shoots a giant piercing arrow that crosses the entire village.", descriptionPt: "Dispara uma flecha gigante e perfurante que atravessa a vila inteira.", wikiUrl: wiki("Giant Arrow"), imageUrl: icon("b/bb/Giant_Arrow.png") },
  { id: "healer-puppet", name: "Healer Puppet", category: "common-equipment", hero: "Archer Queen", description: "Summons a flock of Healers.", descriptionPt: "Invoca um grupo de Curadoras.", wikiUrl: wiki("Healer Puppet"), imageUrl: icon("d/dd/Healer_Puppet.png") },
  { id: "henchmen-puppet", name: "Henchmen Puppet", category: "common-equipment", hero: "Minion Prince", description: "Summons flying bodyguards to support the Minion Prince.", descriptionPt: "Invoca guarda-costas voadores para apoiar o Príncipe Servo.", wikiUrl: wiki("Henchmen Puppet"), imageUrl: icon("d/dc/Henchmen_Puppet.png") },
  { id: "dark-orb", name: "Dark Orb", category: "common-equipment", hero: "Minion Prince", description: "Damages and slows down everything it touches.", descriptionPt: "Causa dano e lentidão em tudo o que toca.", wikiUrl: wiki("Dark Orb"), imageUrl: icon("c/cc/Dark_Orb.png") },
  { id: "metal-pants", name: "Metal Pants", category: "common-equipment", hero: "Minion Prince", description: "Creates a barrier that temporarily blocks almost all damage.", descriptionPt: "Cria uma barreira que bloqueia quase todo o dano por um tempo.", wikiUrl: wiki("Metal Pants"), imageUrl: icon("0/04/Metal_Pants.png") },
  { id: "noble-iron", name: "Noble Iron", category: "common-equipment", hero: "Minion Prince", description: "Increases the speed, range, and power of the Prince's first few attacks.", descriptionPt: "Aumenta a velocidade, o alcance e a força dos primeiros ataques do Príncipe.", wikiUrl: wiki("Noble Iron"), imageUrl: icon("4/4b/Noble_Iron.png") },
  { id: "eternal-tome", name: "Eternal Tome", category: "common-equipment", hero: "Grand Warden", description: "The Grand Warden and nearby friendly units become immune to damage.", descriptionPt: "O Grande Guardião e as unidades aliadas próximas ficam imunes a dano.", wikiUrl: wiki("Eternal Tome"), imageUrl: icon("2/29/Eternal_Tome.png") },
  { id: "life-gem", name: "Life Gem", category: "common-equipment", hero: "Grand Warden", description: "Nearby friendly units gain extra hitpoints.", descriptionPt: "Unidades aliadas próximas ganham pontos de vida extras.", wikiUrl: wiki("Life Gem"), imageUrl: icon("f/fe/Life_Gem.png") },
  { id: "rage-gem", name: "Rage Gem", category: "common-equipment", hero: "Grand Warden", description: "Nearby friendly units do extra damage.", descriptionPt: "Unidades aliadas próximas causam dano extra.", wikiUrl: wiki("Rage Gem"), imageUrl: icon("8/8f/Rage_Gem.png") },
  { id: "healing-tome", name: "Healing Tome", category: "common-equipment", hero: "Grand Warden", description: "Heals the Grand Warden and all nearby friendly units.", descriptionPt: "Cura o Grande Guardião e todas as unidades aliadas próximas.", wikiUrl: wiki("Healing Tome"), imageUrl: icon("5/5e/Healing_Tome.png") },
  { id: "royal-gem", name: "Royal Gem", category: "common-equipment", hero: "Royal Champion", description: "Heals the Royal Champion by an extra large amount.", descriptionPt: "Cura uma grande quantidade de vida da Campeã Real.", wikiUrl: wiki("Royal Gem"), imageUrl: icon("b/b9/Royal_Gem.png") },
  { id: "seeking-shield", name: "Seeking Shield", category: "common-equipment", hero: "Royal Champion", description: "Throws her shield, which bounces between defenses and deals damage.", descriptionPt: "Arremessa o escudo, que quica entre as defesas e causa dano.", wikiUrl: wiki("Seeking Shield"), imageUrl: icon("3/36/Seeking_Shield.png") },
  { id: "hog-rider-puppet", name: "Hog Rider Puppet", category: "common-equipment", hero: "Royal Champion", description: "Summons a stampede of Hog Riders.", descriptionPt: "Invoca uma debandada de Corredores.", wikiUrl: wiki("Hog Rider Puppet"), imageUrl: icon("3/32/Hog_Rider_Puppet.png") },
  { id: "haste-vial", name: "Haste Vial", category: "common-equipment", hero: "Royal Champion", description: "Casts Haste on the Royal Champion.", descriptionPt: "Lança Aceleração na Campeã Real.", wikiUrl: wiki("Haste Vial"), imageUrl: icon("b/b1/Haste_Vial.png") },
  { id: "fire-heart", name: "Fire Heart", category: "common-equipment", hero: "Dragon Duke", description: "Slowly regenerates health and bursts into flames when the Dragon Duke falls.", descriptionPt: "Regenera vida aos poucos e explode em chamas quando o Duque Dragão cai.", wikiUrl: wiki("Fire Heart"), imageUrl: icon("8/86/Fire_Heart.png") },
  { id: "flame-blower", name: "Flame Blower", category: "common-equipment", hero: "Dragon Duke", description: "Blows scorching fire that damages enemies and buildings.", descriptionPt: "Sopra um fogo escaldante que causa dano em inimigos e construções.", wikiUrl: wiki("Flame Blower"), imageUrl: icon("8/89/Flame_Blower.png") },
  { id: "stun-blaster", name: "Stun Blaster", category: "common-equipment", hero: "Dragon Duke", description: "Blasts a shockwave that stuns and damages nearby enemies and buildings.", descriptionPt: "Dispara uma onda de choque que atordoa e causa dano em inimigos e construções próximos.", wikiUrl: wiki("Stun Blaster"), imageUrl: icon("3/34/Stun_Blaster.png") },
  { id: "electro-fangs", name: "Electro Fangs", category: "common-equipment", hero: "Dragon Duke", description: "The Dragon Duke's attacks chain lightning to targets near the one he hits.", descriptionPt: "Os ataques do Duque Dragão soltam raios em cadeia nos alvos próximos ao atingido.", wikiUrl: wiki("Electro Fangs"), imageUrl: icon("2/2c/Electro_Fangs.png") },

  // --- EPIC EQUIPMENT (19) ---
  { id: "giant-gauntlet", name: "Giant Gauntlet", category: "epic-equipment", hero: "Barbarian King", description: "The Barbarian King becomes gigantic, dealing area damage and taking less damage.", descriptionPt: "O Rei Bárbaro fica gigante, causa dano em área e recebe menos dano.", wikiUrl: wiki("Giant Gauntlet"), imageUrl: icon("2/27/Giant_Gauntlet.png") },
  { id: "spiky-ball", name: "Spiky Ball", category: "epic-equipment", hero: "Barbarian King", description: "Shoots a Spiky Ball that bounces between buildings.", descriptionPt: "Dispara uma bola de espinhos que quica entre construções.", wikiUrl: wiki("Spiky Ball"), imageUrl: icon("d/d9/Spiky_Ball.png") },
  { id: "snake-bracelet", name: "Snake Bracelet", category: "epic-equipment", hero: "Barbarian King", description: "Summons snakes that fight by the King's side when he takes damage.", descriptionPt: "Invoca cobras que lutam ao lado do Rei quando ele recebe dano.", wikiUrl: wiki("Snake Bracelet"), imageUrl: icon("5/56/Snake_Bracelet.png") },
  { id: "stick-horse", name: "Stick Horse", category: "epic-equipment", hero: "Barbarian King", description: "Gallops over Walls with extra movement and attack speed after being deployed.", descriptionPt: "Galopa por cima dos Muros, com mais velocidade de movimento e ataque ao entrar em batalha.", wikiUrl: wiki("Stick Horse"), imageUrl: icon("c/c7/Stick_Horse.png") },
  { id: "frozen-arrow", name: "Frozen Arrow", category: "epic-equipment", hero: "Archer Queen", description: "Icy arrows slow down the targets they hit.", descriptionPt: "Flechas de gelo deixam mais lentos os alvos atingidos.", wikiUrl: wiki("Frozen Arrow"), imageUrl: icon("2/23/Frozen_Arrow.png") },
  { id: "magic-mirror", name: "Magic Mirror", category: "epic-equipment", hero: "Archer Queen", description: "Summons clones of the Archer Queen.", descriptionPt: "Invoca clones da Rainha Arqueira.", wikiUrl: wiki("Magic Mirror"), imageUrl: icon("1/1d/Magic_Mirror.png") },
  { id: "action-figure", name: "Action Figure", category: "epic-equipment", hero: "Archer Queen", description: "Summons Giant Giant to fight by the Archer Queen's side.", descriptionPt: "Invoca o Gigante Gigantesco para lutar ao lado da Rainha Arqueira.", wikiUrl: wiki("Action Figure"), imageUrl: icon("7/70/Action_Figure.png") },
  { id: "monolith-arrow", name: "Monolith Arrow", category: "epic-equipment", hero: "Archer Queen", description: "Adds extra damage that decreases when too many units are deployed.", descriptionPt: "Adiciona dano extra, que diminui quando há unidades demais em campo.", wikiUrl: wiki("Monolith Arrow"), imageUrl: icon("3/3b/Monolith_Arrow.png") },
  { id: "dark-crown", name: "Dark Crown", category: "epic-equipment", hero: "Minion Prince", description: "Boosts health and damage up to 3 times as allies are defeated.", descriptionPt: "Aumenta a vida e o dano até 3 vezes conforme aliados são derrotados.", wikiUrl: wiki("Dark Crown"), imageUrl: icon("7/7e/Dark_Crown.png") },
  { id: "meteor-staff", name: "Meteor Staff", category: "epic-equipment", hero: "Minion Prince", description: "Summons meteors that repeatedly strike the nearest defense.", descriptionPt: "Invoca meteoros que atingem várias vezes a defesa mais próxima.", wikiUrl: wiki("Meteor Staff"), imageUrl: icon("0/07/Meteor_Staff.png") },
  { id: "portal-pendant", name: "Portal Pendant", category: "epic-equipment", hero: "Minion Prince", description: "Pulls the Prince and nearby units back, ready to be deployed elsewhere with extra health and Haste.", descriptionPt: "Traz o Príncipe e as unidades próximas de volta, para entrar em outro ponto com mais vida e Aceleração.", wikiUrl: wiki("Portal Pendant"), imageUrl: icon("c/cc/Portal_Pendant.png") },
  { id: "fireball", name: "Fireball", category: "epic-equipment", hero: "Grand Warden", description: "Throws a giant exploding fireball at the closest defense.", descriptionPt: "Lança uma bola de fogo gigante e explosiva na defesa mais próxima.", wikiUrl: wiki("Fireball"), imageUrl: icon("4/49/Fireball_Equipment.png") },
  { id: "lavaloon-puppet", name: "Lavaloon Puppet", category: "epic-equipment", hero: "Grand Warden", description: "Summons spooky Lavaloons.", descriptionPt: "Invoca Lavalões assustadores.", wikiUrl: wiki("Lavaloon Puppet"), imageUrl: icon("b/b6/Lavaloon_Puppet.png") },
  { id: "heroic-torch", name: "Heroic Torch", category: "epic-equipment", hero: "Grand Warden", description: "Nearby troops walk through Walls, move faster, and take less damage.", descriptionPt: "Tropas próximas atravessam Muros, andam mais rápido e recebem menos dano.", wikiUrl: wiki("Heroic Torch"), imageUrl: icon("8/8a/Heroic_Torch.png") },
  { id: "rocket-spear", name: "Rocket Spear", category: "epic-equipment", hero: "Royal Champion", description: "Her next few spear throws are stronger and longer-ranged.", descriptionPt: "Os próximos arremessos de lança ficam mais fortes e com mais alcance.", wikiUrl: wiki("Rocket Spear"), imageUrl: icon("0/00/Rocket_Spear.png") },
  { id: "electro-boots", name: "Electro Boots", category: "epic-equipment", hero: "Royal Champion", description: "Periodically damages everything around the Royal Champion.", descriptionPt: "Causa dano periódico em tudo ao redor da Campeã Real.", wikiUrl: wiki("Electro Boots"), imageUrl: icon("e/ed/Electro_Boots.png") },
  { id: "frost-flake", name: "Frost Flake", category: "epic-equipment", hero: "Royal Champion", description: "Flings flakes at the closest defenses to freeze them.", descriptionPt: "Arremessa flocos nas defesas mais próximas para congelá-las.", wikiUrl: wiki("Frost Flake"), imageUrl: icon("4/4c/Frost_Flake.png") },
  { id: "rocket-backpack", name: "Rocket Backpack", category: "epic-equipment", hero: "Dragon Duke", description: "Dashes across the center of the village breathing fire and avoiding attacks.", descriptionPt: "Dispara pelo centro da vila soprando fogo e escapando dos ataques.", wikiUrl: wiki("Rocket Backpack"), imageUrl: icon("8/8f/Rocket_Backpack.png") },
  { id: "revenge-deck", name: "Revenge Deck", category: "epic-equipment", hero: "Dragon Duke", description: "Defenders who strike the Dragon Duke are dealt a painful hand.", descriptionPt: "Quem ataca o Duque Dragão recebe uma mão de cartas dolorosa.", wikiUrl: wiki("Revenge Deck"), imageUrl: icon("9/96/Revenge_Deck.png") },

  // --- PETS (12) ---
  { id: "lassi", name: "L.A.S.S.I", category: "pet", description: "A loyal hound that chases enemies with unrelenting fury, as long as they don't fly.", descriptionPt: "Cadela leal que persegue os inimigos com fúria, desde que eles não voem.", wikiUrl: wiki("L.A.S.S.I"), imageUrl: icon("6/62/Avatar_L.A.S.S.I.png") },
  { id: "electro-owl", name: "Electro Owl", category: "pet", description: "Zaps enemy defenses from a great distance, but needs good protection.", descriptionPt: "Eletrocuta as defesas inimigas de longe, mas precisa de boa proteção.", wikiUrl: wiki("Electro Owl"), imageUrl: icon("6/6e/Avatar_Electro_Owl.png") },
  { id: "mighty-yak", name: "Mighty Yak", category: "pet", description: "Knocks down Walls and flies into a rage if its companion is knocked out.", descriptionPt: "Derruba Muros e fica furioso se o companheiro for nocauteado.", wikiUrl: wiki("Mighty Yak"), imageUrl: icon("0/03/Avatar_Mighty_Yak.png") },
  { id: "unicorn", name: "Unicorn", category: "pet", description: "Heals its Hero as well as any Healer.", descriptionPt: "Cura seu Herói tão bem quanto uma Curadora.", wikiUrl: wiki("Unicorn"), imageUrl: icon("a/ac/Avatar_Unicorn.png") },
  { id: "frosty", name: "Frosty", category: "pet", description: "Spawns Frostmites that slow down the targets they hit.", descriptionPt: "Gera criaturinhas de gelo que deixam mais lentos os alvos atingidos.", wikiUrl: wiki("Frosty"), imageUrl: icon("e/e6/Avatar_Frosty.png") },
  { id: "diggy", name: "Diggy", category: "pet", description: "Burrows under Walls and stuns defenses when he surfaces.", descriptionPt: "Cava por baixo dos Muros e atordoa as defesas ao sair da terra.", wikiUrl: wiki("Diggy"), imageUrl: icon("6/6b/Avatar_Diggy.png") },
  { id: "poison-lizard", name: "Poison Lizard", category: "pet", description: "Very fast, and spits slowing toxins at its foes.", descriptionPt: "Muito rápido, cospe toxinas que deixam os inimigos lentos.", wikiUrl: wiki("Poison Lizard"), imageUrl: icon("a/aa/Avatar_Poison_Lizard.png") },
  { id: "phoenix", name: "Phoenix", category: "pet", description: "Starts as an egg and hatches when its Hero goes down, granting brief invulnerability.", descriptionPt: "Começa como ovo e choca quando o Herói cai, dando a ele uma breve invulnerabilidade.", wikiUrl: wiki("Phoenix"), imageUrl: icon("4/4f/Avatar_Phoenix.png") },
  { id: "spirit-fox", name: "Spirit Fox", category: "pet", description: "Fights alongside its Hero and helps with a little invisibility.", descriptionPt: "Luta ao lado do Herói e ajuda com um pouco de invisibilidade.", wikiUrl: wiki("Spirit Fox"), imageUrl: icon("5/52/Avatar_Spirit_Fox.png") },
  { id: "angry-jelly", name: "Angry Jelly", category: "pet", description: "Convinces its Hero to attack defenses, then splits off to fight on its own.", descriptionPt: "Convence o Herói a atacar defesas e depois se separa para lutar por conta própria.", wikiUrl: wiki("Angry Jelly"), imageUrl: icon("3/3a/Avatar_Angry_Jelly.png") },
  { id: "sneezy", name: "Sneezy", category: "pet", description: "Sneezes tanky Boogers at buildings and goes on the attack when her Hero falls.", descriptionPt: "Espirra Melecas resistentes nas construções e parte para o ataque quando o Herói cai.", wikiUrl: wiki("Sneezy"), imageUrl: icon("9/96/Avatar_Sneezy.png") },
  { id: "greedy-raven", name: "Greedy Raven", category: "pet", description: "A masked bandit that deals extra damage to resource buildings.", descriptionPt: "Bandido mascarado que causa dano extra em construções de recursos.", wikiUrl: wiki("Greedy Raven"), imageUrl: icon("5/56/Avatar_Greedy_Raven.png") },

  // --- HEROES (6) ---
  { id: "barbarian-king", name: "Barbarian King", category: "hero", description: "Soaks up huge amounts of damage and smashes anything in his path.", descriptionPt: "Aguenta muito dano e esmaga tudo o que encontra pelo caminho.", wikiUrl: wiki("Barbarian King"), imageUrl: icon("2/26/Avatar_Hero_Barbarian_King.png") },
  { id: "archer-queen", name: "Archer Queen", category: "hero", description: "A graceful huntress who snipes targets from afar with her powerful X-Bow.", descriptionPt: "Caçadora elegante que acerta alvos de longe com sua poderosa besta.", wikiUrl: wiki("Archer Queen"), imageUrl: icon("b/b6/Avatar_Hero_Archer_Queen.png") },
  { id: "minion-prince", name: "Minion Prince", category: "hero", description: "The self-proclaimed Prince of Darkness attacks from the skies with dark magic.", descriptionPt: "O autoproclamado Príncipe das Trevas ataca do céu com magia sombria.", wikiUrl: wiki("Minion Prince"), imageUrl: icon("1/17/Avatar_Hero_Minion_Prince.png") },
  { id: "grand-warden", name: "Grand Warden", category: "hero", description: "A master of magic who supports troops and can walk or fly over Walls.", descriptionPt: "Mestre da magia que apoia as tropas e anda ou voa por cima dos Muros.", wikiUrl: wiki("Grand Warden"), imageUrl: icon("1/1d/Avatar_Hero_Grand_Warden.png") },
  { id: "royal-champion", name: "Royal Champion", category: "hero", description: "Jumps over Walls to stab defenses up close and personal.", descriptionPt: "Pula os Muros para atacar as defesas de perto com sua lança.", wikiUrl: wiki("Royal Champion"), imageUrl: icon("8/8e/Avatar_Hero_Royal_Champion.png") },
  { id: "dragon-duke", name: "Dragon Duke", category: "hero", description: "A tanky flying Hero who gets mightier when separated from friendly flying units.", descriptionPt: "Herói voador resistente que fica mais forte longe das unidades voadoras aliadas.", wikiUrl: wiki("Dragon Duke"), imageUrl: icon("d/d6/Avatar_Hero_Dragon_Duke.png") },
];

export const REWARDS = [
  { count: 10, name: "Card Collector Decoration", namePt: "Decoração Colecionador de Cartas", emoji: "📖" },
  { count: 20, name: "7,000 Shiny Ore", namePt: "7.000 Minério Brilhante", emoji: "✨" },
  { count: 30, name: "600 Glowy Ore", namePt: "600 Minério Reluzente", emoji: "🌟" },
  { count: 40, name: "50 Starry Ore", namePt: "50 Minério Estelar", emoji: "⭐" },
  { count: 50, name: "Book of Fighting", namePt: "Livro da Luta", emoji: "📕" },
  { count: 61, name: "Collector Case Super Decoration", namePt: "Superdecoração Vitrine de Colecionador", emoji: "🏆" },
];

export const SET_REWARDS: Record<CardCategory, { name: string; namePt: string; emoji: string }> = {
  "common-equipment": { name: "5 Chests", namePt: "5 Baús", emoji: "🧰" },
  "epic-equipment": { name: "Epic Chest", namePt: "Baú Épico", emoji: "🎁" },
  pet: { name: "Rune of Elixir", namePt: "Runa de Elixir", emoji: "💧" },
  hero: { name: "Rune of Dark Elixir", namePt: "Runa de Elixir Negro", emoji: "🌑" },
};

// Supercell has not published Season 2 values yet. While null, the matching panel stays hidden.
// Season 1 used 50/70/90/110 gems per category and 2 duplicates per pack (3 for the rarest category).
export const GEM_COST_PER_CARD: Record<CardCategory, number> | null = null;
export const TRADER_DUPLICATES_PER_PACK: Record<CardCategory, number> | null = null;
