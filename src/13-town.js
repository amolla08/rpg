// ========================================
// 중앙 마을 / 화폐 / 상점 / 귀환 / 시설 시스템
// 마을 중심: 오버월드 (0, 0), 기본 구역: 200x200
// ========================================

const TOWN_CENTER = { x: 0, z: 0 };
const TOWN_HALF_SIZE = 100;
let TOWN_BASE_Y = 70;
let TOWN_GENERATION_RUNNING = false;
let TOWN_WAITING_FOR_VOLCANO = false;
const TOWN_MONEY_KEY = "rpg_player_money_v1";
const TOWN_FIRST_JOB_KEY = "rpg_first_job_reward_v1";
const TOWN_GENERATED_KEY = "rpg_town_generated_v1";
const TOWN_STYLE_VERSION_KEY = "rpg_town_style_version_v1";
const TOWN_BASE_Y_KEY = "rpg_town_base_y_v1";
const TOWN_NPC_TAG = "rpg_town_merchant";
const TOWN_MAP_KEY = "rpg_explorer_map_data_v1";
const TOWN_PROTECTED_AREAS = [
  { minX: -100, maxX: 99, minZ: -100, maxZ: 99 },
  // 마을 외곽 도로와 건물의 완충 구역
  { minX: -105, maxX: 104, minZ: -105, maxZ: 104 }
];

const TOWN_SHOPS = {
  mineral: {
    title: "광물상",
    greeting: "기본 광물을 판매하고 플레이어의 광물을 매입합니다.",
    sells: [
      ["minecraft:coal", "석탄", 8],
      ["minecraft:raw_copper", "구리 원석", 10],
      ["minecraft:copper_ingot", "구리 주괴", 16],
      ["minecraft:raw_iron", "철 원석", 18],
      ["minecraft:iron_ingot", "철 주괴", 32],
    ],
    buys: [
      ["minecraft:coal", "석탄", 4],
      ["minecraft:raw_copper", "구리 원석", 5],
      ["minecraft:copper_ingot", "구리 주괴", 8],
      ["minecraft:raw_iron", "철 원석", 9],
      ["minecraft:iron_ingot", "철 주괴", 16],
      ["minecraft:raw_gold", "금 원석", 15],
      ["minecraft:gold_ingot", "금 주괴", 24],
      ["minecraft:redstone", "레드스톤", 5],
      ["minecraft:lapis_lazuli", "청금석", 8],
      ["minecraft:diamond", "다이아몬드", 100],
      ["minecraft:emerald", "에메랄드", 75],
      ["minecraft:quartz", "네더 석영", 10],
      ["minecraft:ancient_debris", "고대 잔해", 180],
      ["minecraft:amethyst_shard", "자수정 조각", 12],
      ["minecraft:prismarine_crystals", "프리즈머린 수정", 14],
      ["minecraft:echo_shard", "메아리 조각", 90]
    ]
  },
  seeds: {
    title: "농산물상",
    greeting: "씨앗을 판매하고 농부가 생산한 일반 농산물을 매입합니다.",
    sells: [
      ["minecraft:wheat_seeds", "밀 씨앗", 5],
      ["minecraft:beetroot_seeds", "비트 씨앗", 7],
      ["minecraft:melon_seeds", "수박 씨앗", 12],
      ["minecraft:pumpkin_seeds", "호박 씨앗", 12]
    ],
    buys: [
      ["minecraft:wheat", "밀", 5],
      ["minecraft:carrot", "당근", 5],
      ["minecraft:potato", "감자", 5],
      ["minecraft:beetroot", "비트", 5],
      ["minecraft:melon_slice", "수박 조각", 3],
      ["minecraft:pumpkin", "호박", 9],
      ["minecraft:sugar_cane", "사탕수수", 4],
      ["minecraft:cocoa_beans", "코코아 콩", 5],
      ["minecraft:nether_wart", "네더 사마귀", 8],
      ["minecraft:bamboo", "대나무", 2],
      ["minecraft:sweet_berries", "달콤한 열매", 3],
      ["minecraft:glow_berries", "발광 열매", 7],
      ["minecraft:apple", "사과", 6],
      ["minecraft:brown_mushroom", "갈색 버섯", 3],
      ["minecraft:red_mushroom", "빨간 버섯", 3],
      ["minecraft:egg", "달걀", 4],
      ["minecraft:milk_bucket", "우유", 10],
      ["minecraft:honey_bottle", "꿀이 든 병", 9]
    ]
  },
  food: {
    title: "음식상",
    greeting: "바닐라 음식만 판매합니다. 플레이어 물품은 매입하지 않습니다.",
    sells: [
      ["minecraft:beetroot", "비트", 5],
      ["minecraft:bread", "빵", 12],
      ["minecraft:cooked_cod", "구운 대구", 18],
      ["minecraft:cooked_salmon", "구운 연어", 25],
      ["minecraft:cooked_chicken", "구운 닭고기", 28],
      ["minecraft:cooked_porkchop", "구운 돼지고기", 32],
      ["minecraft:cooked_mutton", "구운 양고기", 30],
      ["minecraft:cooked_beef", "구운 소고기", 38],
      ["minecraft:baked_potato", "구운 감자", 13],
      ["minecraft:mushroom_stew", "버섯 스튜", 24],
      ["minecraft:rabbit_stew", "토끼 스튜", 35],
      ["minecraft:golden_carrot", "황금 당근", 65],
      ["minecraft:golden_apple", "황금 사과", 140]
    ],
    buys: []
  },
  general: {
    title: "잡화상",
    greeting: "에너지 드링크와 탐험 지도를 취급하고 몬스터 부산물을 매입합니다.",
    sells: [
      ["minecraft:honey_bottle", "§b에너지 드링크", 15, "§b에너지 드링크"]
    ],
    buys: [
      ["minecraft:rotten_flesh", "썩은 살점", 2],
      ["minecraft:bone", "뼈", 3],
      ["minecraft:string", "실", 3],
      ["minecraft:spider_eye", "거미 눈", 5],
      ["minecraft:gunpowder", "화약", 7],
      ["minecraft:ender_pearl", "엔더 진주", 35],
      ["minecraft:blaze_rod", "블레이즈 막대", 25],
      ["minecraft:ghast_tear", "가스트 눈물", 55],
      ["minecraft:slime_ball", "슬라임볼", 8],
      ["minecraft:phantom_membrane", "팬텀 막", 18],
      ["minecraft:shulker_shell", "셜커 껍데기", 65],
      ["minecraft:prismarine_shard", "프리즈머린 조각", 8],
      ["minecraft:nautilus_shell", "앵무조개 껍데기", 45],
      ["minecraft:leather", "가죽", 5],
      ["minecraft:feather", "깃털", 2]
    ]
  }
};


const TOWN_MARKET_KEY = "rpg_town_market_v1";
function loadTownMarket() {
  try {
    const raw = world.getDynamicProperty(TOWN_MARKET_KEY);
    return typeof raw === "string" && raw ? JSON.parse(raw) : { items: {}, lastRestock: 0 };
  } catch { return { items: {}, lastRestock: 0 }; }
}
function saveTownMarket(data) {
  try { world.setDynamicProperty(TOWN_MARKET_KEY, JSON.stringify(data)); } catch {}
}
function getTownMarketItem(shopId, typeId) {
  const market = loadTownMarket();
  const key = shopId + ":" + typeId;
  if (!market.items[key]) market.items[key] = { stock: 32, demand: 0 };
  return market.items[key];
}
function getTownItemPrice(shopId, typeId, basePrice) {
  const item = getTownMarketItem(shopId, typeId);
  const multiplier = Math.max(0.75, Math.min(1.5, 1 + item.demand / 100));
  return Math.max(1, Math.round(basePrice * multiplier));
}
function recordTownTrade(shopId, typeId, amount, mode) {
  const market = loadTownMarket();
  const key = shopId + ":" + typeId;
  if (!market.items[key]) market.items[key] = { stock: 32, demand: 0 };
  const item = market.items[key];
  if (mode === "buy") {
    item.stock = Math.max(0, item.stock - amount);
    item.demand = Math.min(50, item.demand + amount * 2);
  } else {
    item.stock = Math.min(64, item.stock + amount);
    item.demand = Math.max(-25, item.demand - amount);
  }
  market.items[key] = item;
  saveTownMarket(market);
}
system.runInterval(() => {
  const market = loadTownMarket();
  const now = Date.now();
  if (!market.lastRestock) market.lastRestock = now;
  if (now - market.lastRestock < 30 * 60 * 1000) return;
  for (const key of Object.keys(market.items || {})) {
    const item = market.items[key];
    item.stock = Math.min(64, (Number(item.stock) || 0) + 32);
    item.demand = Math.trunc((Number(item.demand) || 0) * 0.5);
  }
  market.lastRestock = now;
  saveTownMarket(market);
  console.warn("[TownMarket] 상점 재고 보충 및 가격 안정화 완료");
}, 1200);

function loadTownMoney() {
  try {
    const raw = world.getDynamicProperty(TOWN_MONEY_KEY);
    return typeof raw === "string" && raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}
function saveTownMoney(data) {
  try { world.setDynamicProperty(TOWN_MONEY_KEY, JSON.stringify(data)); }
  catch (error) { console.warn(`[TownMoney] 저장 실패: ${error}`); }
}
function getTownMoney(player) {
  const data = loadTownMoney();
  return Math.max(0, Math.floor(Number(data[player.id]) || 0));
}
function changeTownMoney(player, delta) {
  const data = loadTownMoney();
  const next = Math.max(0, Math.floor(Number(data[player.id]) || 0) + delta);
  if (next < 0 || (delta < 0 && (Number(data[player.id]) || 0) < -delta)) return false;
  data[player.id] = next;
  saveTownMoney(data);
  return true;
}
function grantStartingTownMoney(player) {
  try {
    const raw = world.getDynamicProperty(TOWN_FIRST_JOB_KEY);
    const data = typeof raw === "string" && raw ? JSON.parse(raw) : {};
    if (data[player.id]) return false;
    const money = loadTownMoney();
    money[player.id] = (Number(money[player.id]) || 0) + 30;
    saveTownMoney(money);
    data[player.id] = true;
    world.setDynamicProperty(TOWN_FIRST_JOB_KEY, JSON.stringify(data));
    player.sendMessage("§6[초기 정착 지원금] §e30G§f를 지급했습니다!");
    return true;
  } catch (error) {
    console.warn(`[TownMoney] 초기 자금 지급 실패: ${error}`);
    return false;
  }
}

function isTownProtectedLocation(location) {
  const x = Math.floor(location.x), z = Math.floor(location.z);
  return TOWN_PROTECTED_AREAS.some(a =>
    x >= a.minX && x <= a.maxX && z >= a.minZ && z <= a.maxZ
  );
}
function isTownFarmLocation(location) {
  const x = Math.floor(location.x), z = Math.floor(location.z);
  return x >= -90 && x <= -45 && z >= 35 && z <= 85;
}
function isTownRepairBlock(block) {
  const p = block.location;
  return Math.floor(p.x) >= 48 && Math.floor(p.x) <= 70 &&
    Math.floor(p.z) >= 38 && Math.floor(p.z) <= 60;
}

function townSetBlock(dimension, x, y, z, typeId) {
  try {
    const block = dimension.getBlock({ x, y, z });
    if (block) block.setType(typeId);
  } catch {}
}
function townFill(dimension, x1, y1, z1, x2, y2, z2, typeId) {
  for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
      for (let z = Math.min(z1, z2); z <= Math.max(z1, z2); z++) {
        townSetBlock(dimension, x, y, z, typeId);
      }
    }
  }
}
function townFindGroundY(dimension, x, z) {
  for (let y = TOWN_BASE_Y + 12; y >= TOWN_BASE_Y - 12; y--) {
    try {
      const block = dimension.getBlock({ x, y, z });
      if (block && !["minecraft:air","minecraft:cave_air","minecraft:void_air","minecraft:water","minecraft:lava"].includes(block.typeId)) return y;
    } catch {}
  }
  return TOWN_BASE_Y - 1;
}
function buildTownRoad(dimension, x1, z1, x2, z2, width = 5) {
  const half = Math.floor(width / 2);
  const minX = x1 === x2 ? x1 - half : Math.min(x1, x2);
  const maxX = x1 === x2 ? x1 + half : Math.max(x1, x2);
  const minZ = z1 === z2 ? z1 - half : Math.min(z1, z2);
  const maxZ = z1 === z2 ? z1 + half : Math.max(z1, z2);
  for (let x = minX; x <= maxX; x++) {
    for (let z = minZ; z <= maxZ; z++) {
      const roadY = townFindGroundY(dimension, x, z) + 1;
      townSetBlock(dimension, x, roadY, z, "minecraft:stone_bricks");
      for (let y = roadY + 1; y <= roadY + 3; y++) townSetBlock(dimension, x, y, z, "minecraft:air");
    }
  }
}
function buildTownBuilding(dimension, cx, cz, width, depth, height, wall, roof, signText) {
  const x1 = cx - Math.floor(width / 2), x2 = cx + Math.floor(width / 2);
  const z1 = cz - Math.floor(depth / 2), z2 = cz + Math.floor(depth / 2);
  townFill(dimension, x1, TOWN_BASE_Y, z1, x2, TOWN_BASE_Y, z2, "minecraft:stone_bricks");
  for (let x = x1; x <= x2; x++) {
    for (let z = z1; z <= z2; z++) {
      const edge = x === x1 || x === x2 || z === z1 || z === z2;
      for (let y = TOWN_BASE_Y + 1; y <= TOWN_BASE_Y + height; y++) {
        const doorway = z === z2 && x === cx && y <= TOWN_BASE_Y + 2;
        townSetBlock(dimension, x, y, z, edge && !doorway ? wall : "minecraft:air");
      }
      if (x === x1 || x === x2 || z === z1 || z === z2) {
        townSetBlock(dimension, x, TOWN_BASE_Y + height + 1, z, roof);
      }
    }
  }
  for (let x = x1 + 1; x < x2; x++) {
    for (let z = z1 + 1; z < z2; z++) {
      townSetBlock(dimension, x, TOWN_BASE_Y + height + 1, z, roof);
    }
  }
  // 내부 조명과 간단한 가구
  townSetBlock(dimension, cx, TOWN_BASE_Y + 2, cz, "minecraft:lantern");
  townSetBlock(dimension, cx - 2, TOWN_BASE_Y + 1, cz - 1, "minecraft:barrel");
  townSetBlock(dimension, cx + 2, TOWN_BASE_Y + 1, cz - 1, "minecraft:barrel");
  townSetBlock(dimension, cx, TOWN_BASE_Y + 1, z2, "minecraft:air");
  townSetBlock(dimension, cx, TOWN_BASE_Y + 2, z2, "minecraft:air");
  return { x: cx, y: TOWN_BASE_Y + 1, z: cz };
}
function spawnTownNpc(dimension, shopId, x, z, name) {
  try {
    const y = TOWN_BASE_Y + 1;
    const existing = dimension.getEntities({ tags: [`town_npc_${shopId}`] });
    if (existing.length) return;
    const npc = dimension.spawnEntity("minecraft:villager_v2", { x: x + 0.5, y, z: z + 0.5 });
    npc.nameTag = `§6[${name}]§r`;
    npc.addTag(TOWN_NPC_TAG);
    npc.addTag(`town_npc_${shopId}`);
    npc.addTag("rpg_town_protected");
    npc.triggerEvent("minecraft:become_farmer");
  } catch (error) {
    console.warn(`[Town] NPC 생성 실패(${shopId}): ${error}`);
  }
}
function buildTownGenerator() {
  const dimension = world.getDimension("overworld");
  // 중앙 광장: 분수, 시계탑, 벤치, 조명
  townFill(dimension, -16, TOWN_BASE_Y, -16, 16, TOWN_BASE_Y, 16, "minecraft:stone_bricks");
  townFill(dimension, -6, TOWN_BASE_Y + 1, -6, 6, TOWN_BASE_Y + 1, 6, "minecraft:polished_andesite");
  townFill(dimension, -3, TOWN_BASE_Y + 2, -3, 3, TOWN_BASE_Y + 2, 3, "minecraft:water");
  townFill(dimension, -2, TOWN_BASE_Y + 2, -2, 2, TOWN_BASE_Y + 2, 2, "minecraft:water");
  townFill(dimension, -1, TOWN_BASE_Y + 3, -1, 1, TOWN_BASE_Y + 3, 1, "minecraft:water");
  // 시계탑은 광장 중심에서 살짝 동쪽으로 치우친 랜드마크
  townFill(dimension, 10, TOWN_BASE_Y + 1, -5, 13, TOWN_BASE_Y + 17, -2, "minecraft:stone_bricks");
  townFill(dimension, 9, TOWN_BASE_Y + 17, -6, 14, TOWN_BASE_Y + 18, -1, "minecraft:dark_oak_planks");
  townFill(dimension, 10, TOWN_BASE_Y + 19, -5, 13, TOWN_BASE_Y + 21, -2, "minecraft:glass");
  for (const [x, z] of [[-10,-10],[-10,10],[10,10],[-10,0],[0,-10],[0,10]]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:oak_slab");
    townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:lantern");
  }

  // 방사형 도로와 광장 연결
  buildTownRoad(dimension, 0, 16, 0, 88, 5);
  buildTownRoad(dimension, 0, -16, 0, -88, 5);
  buildTownRoad(dimension, 16, 0, 88, 0, 5);
  buildTownRoad(dimension, -16, 0, -88, 0, 5);
  buildTownRoad(dimension, -88, -24, 88, -24, 3);
  buildTownRoad(dimension, -88, 24, 88, 24, 3);

  // 길드와 여관
  buildTownBuilding(dimension, 0, -48, 19, 17, 8, "minecraft:bricks", "minecraft:dark_oak_planks", "길드");
  buildTownBuilding(dimension, 0, 48, 15, 13, 6, "minecraft:spruce_planks", "minecraft:dark_oak_planks", "여관");
  townSetBlock(dimension, -4, TOWN_BASE_Y + 1, -48, "minecraft:lectern");
  townSetBlock(dimension, 4, TOWN_BASE_Y + 1, -48, "minecraft:bookshelf");
  townSetBlock(dimension, -3, TOWN_BASE_Y + 1, 48, "minecraft:red_bed");
  townSetBlock(dimension, 3, TOWN_BASE_Y + 1, 48, "minecraft:campfire");

  // 상점 거리: 광물상, 농산물상, 음식상, 잡화상
  buildTownBuilding(dimension, 38, -28, 13, 11, 5, "minecraft:stone_bricks", "minecraft:oak_planks", "광물상");
  buildTownBuilding(dimension, 58, -28, 13, 11, 5, "minecraft:oak_planks", "minecraft:dark_oak_planks", "농산물상");
  buildTownBuilding(dimension, 38, 28, 13, 11, 5, "minecraft:bricks", "minecraft:dark_oak_planks", "음식상");
  buildTownBuilding(dimension, 58, 28, 13, 11, 5, "minecraft:spruce_planks", "minecraft:oak_planks", "잡화상");

  // 대장장이 작업장과 수리 전용 구역 (수리 기능 Lv.20 잠금)
  buildTownBuilding(dimension, -58, -35, 21, 17, 7, "minecraft:polished_deepslate", "minecraft:deepslate_tiles", "대장장이 작업장");
  buildTownBuilding(dimension, 64, 52, 13, 11, 5, "minecraft:stone_bricks", "minecraft:dark_oak_planks", "수리점");
  townSetBlock(dimension, -62, TOWN_BASE_Y + 1, -35, "minecraft:anvil");
  townSetBlock(dimension, -58, TOWN_BASE_Y + 1, -35, "minecraft:smithing_table");
  townSetBlock(dimension, -54, TOWN_BASE_Y + 1, -35, "minecraft:blast_furnace");
  townSetBlock(dimension, 58, TOWN_BASE_Y + 1, 49, "minecraft:anvil");
  townSetBlock(dimension, 62, TOWN_BASE_Y + 1, 49, "minecraft:grindstone");

  // 농부 전용 농장, 밭/관개수로/창고
  townFill(dimension, -90, TOWN_BASE_Y, 35, -45, TOWN_BASE_Y, 85, "minecraft:dirt");
  for (let x = -88; x <= -47; x++) {
    for (let z = 38; z <= 82; z++) {
      if (x % 7 === 0) townSetBlock(dimension, x, TOWN_BASE_Y, z, "minecraft:water");
      else townSetBlock(dimension, x, TOWN_BASE_Y, z, "minecraft:farmland");
    }
  }
  for (const [x,z,id] of [
    [-86,40,"minecraft:wheat"],[-80,40,"minecraft:carrots"],[-74,40,"minecraft:potatoes"],
    [-68,40,"minecraft:beetroots"],[-62,40,"minecraft:pumpkin"],[-56,40,"minecraft:melon"]
  ]) townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, id);
  buildTownBuilding(dimension, -68, 75, 13, 11, 5, "minecraft:spruce_planks", "minecraft:oak_planks", "농산물 창고");

  // 마을 입구와 장식
  for (const z of [-92, 92]) {
    townSetBlock(dimension, -4, TOWN_BASE_Y + 1, z, "minecraft:stone_bricks");
    townSetBlock(dimension, 4, TOWN_BASE_Y + 1, z, "minecraft:stone_bricks");
    townSetBlock(dimension, -4, TOWN_BASE_Y + 5, z, "minecraft:lantern");
    townSetBlock(dimension, 4, TOWN_BASE_Y + 5, z, "minecraft:lantern");
  }
  for (let x = -95; x <= 95; x += 10) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, -95, "minecraft:oak_leaves");
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, 95, "minecraft:oak_leaves");
  }

  // 상인 NPC
  spawnTownNpc(dimension, "mineral", 38, -22, "광물상");
  spawnTownNpc(dimension, "seeds", 58, -22, "농산물상");
  spawnTownNpc(dimension, "food", 38, 34, "음식상");
  spawnTownNpc(dimension, "general", 58, 34, "잡화상");
  spawnTownNpc(dimension, "inn", 0, 54, "여관 주인");
  spawnTownNpc(dimension, "repair", 66, 58, "수리 담당");
  spawnTownNpc(dimension, "guild", 0, -40, "길드 안내원");

  try { world.setDynamicProperty(TOWN_GENERATED_KEY, true); } catch {}
  console.warn("[Town] 200x200 중앙 마을 생성 완료");
}
function buildTownLampPost(dimension, x, z) {
  townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:stone_brick_wall");
  townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:stone_brick_wall");
  townSetBlock(dimension, x, TOWN_BASE_Y + 3, z, "minecraft:oak_fence");
  townSetBlock(dimension, x, TOWN_BASE_Y + 4, z, "minecraft:lantern");
}
function buildTownWindow(dimension, x, y, z) {
  townSetBlock(dimension, x, y, z, "minecraft:glass_pane");
  townSetBlock(dimension, x - 1, y, z, "minecraft:dark_oak_trapdoor");
  townSetBlock(dimension, x + 1, y, z, "minecraft:dark_oak_trapdoor");
}
function buildTownDecorativeTree(dimension, x, z, height = 5) {
  for (let y = 1; y <= height; y++) {
    townSetBlock(dimension, x, TOWN_BASE_Y + y, z, "minecraft:spruce_log");
  }
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      for (let dy = height - 1; dy <= height + 1; dy++) {
        if (Math.abs(dx) + Math.abs(dz) + Math.abs(dy - height) > 5) continue;
        townSetBlock(dimension, x + dx, TOWN_BASE_Y + dy, z + dz, "minecraft:spruce_leaves");
      }
    }
  }
  townSetBlock(dimension, x, TOWN_BASE_Y + height + 2, z, "minecraft:lantern");
}

function buildTownBench(dimension, x, z, facing = "north") {
  const stair = facing === "north" ? "minecraft:spruce_stairs" :
    facing === "south" ? "minecraft:spruce_stairs" :
    "minecraft:spruce_stairs";
  townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, stair);
  townSetBlock(dimension, x + 1, TOWN_BASE_Y + 1, z, stair);
  townSetBlock(dimension, x, TOWN_BASE_Y + 2, z - 1, "minecraft:oak_sign");
  townSetBlock(dimension, x + 1, TOWN_BASE_Y + 2, z - 1, "minecraft:oak_sign");
}

function buildTownPlanter(dimension, x, z) {
  townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:composter");
  townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:flowering_azalea_leaves");
  townSetBlock(dimension, x + 1, TOWN_BASE_Y + 1, z, "minecraft:barrel");
  townSetBlock(dimension, x + 1, TOWN_BASE_Y + 2, z, "minecraft:poppy");
}

function townSetRoofStair(dimension, x, y, z, typeId, direction) {
  // Use vanilla stair blocks without relying on an unavailable permutation import.
  townSetBlock(dimension, x, y, z, typeId);
}
function rebuildTownRoof(dimension, cx, cz, width, depth, height, beam, stair) {
  const x1=cx-Math.floor(width/2), x2=cx+Math.floor(width/2);
  const z1=cz-Math.floor(depth/2), z2=cz+Math.floor(depth/2);
  const eave=TOWN_BASE_Y+height;
  townFill(dimension,x1-2,eave+1,z1-2,x2+2,eave+8,z2+2,"minecraft:air");
  townFill(dimension,x1-2,eave+1,z1-2,x2+2,eave+1,z2+2,beam);
  for(let tier=0;tier<Math.ceil((width+4)/2);tier++){
    const lx=x1-2+tier, rx=x2+2-tier, y=eave+2+tier;
    if(lx>rx) break;
    for(let z=z1-2;z<=z2+2;z++){
      townSetRoofStair(dimension,lx,y,z,stair,0);
      if(rx!==lx) townSetRoofStair(dimension,rx,y,z,stair,1);
    }
  }
  const ridgeY=eave+2+Math.floor((width+4)/2);
  townFill(dimension,cx-1,ridgeY,z1-1,cx+1,ridgeY,z2+1,beam);
  townSetBlock(dimension,cx,ridgeY+1,cz,"minecraft:lantern");
}
function rebuildTownClockTower(dimension) {
  townFill(dimension,8,TOWN_BASE_Y+1,-7,15,TOWN_BASE_Y+27,0,"minecraft:air");
  townFill(dimension,8,TOWN_BASE_Y+1,-7,15,TOWN_BASE_Y+4,0,"minecraft:stone_bricks");
  townFill(dimension,9,TOWN_BASE_Y+5,-6,14,TOWN_BASE_Y+15,-1,"minecraft:spruce_planks");
  for(const [x,z] of [[9,-6],[14,-6],[9,-1],[14,-1]]) townFill(dimension,x,TOWN_BASE_Y+5,z,x,TOWN_BASE_Y+20,z,"minecraft:dark_oak_log");
  // Four pale stone clock faces; no gold blocks.
  townFill(dimension,10,TOWN_BASE_Y+9,-7,13,TOWN_BASE_Y+13,-7,"minecraft:calcite");
  townFill(dimension,10,TOWN_BASE_Y+9,0,13,TOWN_BASE_Y+13,0,"minecraft:calcite");
  townFill(dimension,8,TOWN_BASE_Y+9,-5,8,TOWN_BASE_Y+13,-2,"minecraft:calcite");
  townFill(dimension,15,TOWN_BASE_Y+9,-5,15,TOWN_BASE_Y+13,-2,"minecraft:calcite");
  for(const [x,y,z] of [[11,11,-7],[12,11,-7],[11,12,-7],[11,11,0],[12,11,0],[11,12,0],[8,11,-4],[8,12,-4],[15,11,-4],[15,12,-4]]) townSetBlock(dimension,x,TOWN_BASE_Y+y,z,"minecraft:blackstone");
  // Open belfry and bell.
  townFill(dimension,10,TOWN_BASE_Y+16,-5,13,TOWN_BASE_Y+20,-2,"minecraft:air");
  for(const [x,z] of [[10,-5],[13,-5],[10,-2],[13,-2]]) townFill(dimension,x,TOWN_BASE_Y+16,z,x,TOWN_BASE_Y+20,z,"minecraft:stone_brick_wall");
  townSetBlock(dimension,11,TOWN_BASE_Y+18,-3,"minecraft:bell");
  townFill(dimension,8,TOWN_BASE_Y+21,-7,15,TOWN_BASE_Y+21,0,"minecraft:dark_oak_planks");
  for(let t=0;t<4;t++) townFill(dimension,8+t,TOWN_BASE_Y+22+t,-7+t,15-t,TOWN_BASE_Y+22+t,-t,"minecraft:spruce_stairs");
  townSetBlock(dimension,11,TOWN_BASE_Y+26,-3,"minecraft:lightning_rod");
}
function applyTownMedievalStyleUpgrade(dimension) {
  if (world.getDynamicProperty(TOWN_STYLE_VERSION_KEY) >= 7) return;
  TOWN_BASE_Y=0;
  world.setDynamicProperty(TOWN_BASE_Y_KEY,0);

  // Rebuild every road over its local ground height.
  buildTownRoad(dimension,0,16,0,88,5);
  buildTownRoad(dimension,0,-16,0,-88,5);
  buildTownRoad(dimension,16,0,88,0,5);
  buildTownRoad(dimension,-16,0,-88,0,5);
  buildTownRoad(dimension,-88,-24,88,-24,3);
  buildTownRoad(dimension,-88,24,88,24,3);

  const buildings=[
    [0,-48,19,17,8,"minecraft:dark_oak_log","minecraft:spruce_stairs"],
    [0,48,15,13,6,"minecraft:spruce_log","minecraft:dark_oak_stairs"],
    [38,-28,13,11,5,"minecraft:dark_oak_log","minecraft:oak_stairs"],
    [58,-28,13,11,5,"minecraft:spruce_log","minecraft:spruce_stairs"],
    [38,28,13,11,5,"minecraft:dark_oak_log","minecraft:brick_stairs"],
    [58,28,13,11,5,"minecraft:oak_log","minecraft:dark_oak_stairs"],
    [-58,-35,21,17,7,"minecraft:deepslate_bricks","minecraft:deepslate_tile_stairs"],
    [64,52,13,11,5,"minecraft:dark_oak_log","minecraft:stone_brick_stairs"],
    [-68,75,13,11,5,"minecraft:oak_log","minecraft:spruce_stairs"]
  ];
  for(const row of buildings) rebuildTownRoof(dimension,...row);
  rebuildTownClockTower(dimension);

  // Raised fountain jet: water starts above the basin and cascades into it.
  townFill(dimension,-5,TOWN_BASE_Y+1,-5,5,TOWN_BASE_Y+10,5,"minecraft:air");
  townFill(dimension,-5,TOWN_BASE_Y+1,-5,5,TOWN_BASE_Y+1,5,"minecraft:polished_andesite");
  for(let x=-4;x<=4;x++) for(let z=-4;z<=4;z++){
    if(Math.abs(x)===4||Math.abs(z)===4){
      townSetBlock(dimension,x,TOWN_BASE_Y+2,z,"minecraft:stone_bricks");
      townSetBlock(dimension,x,TOWN_BASE_Y+3,z,"minecraft:stone_brick_wall");
    } else townSetBlock(dimension,x,TOWN_BASE_Y+2,z,"minecraft:water");
  }
  townFill(dimension,-1,TOWN_BASE_Y+2,-1,1,TOWN_BASE_Y+3,1,"minecraft:polished_andesite");
  townSetBlock(dimension,0,TOWN_BASE_Y+8,0,"minecraft:water");
  for(let y=TOWN_BASE_Y+4;y<=TOWN_BASE_Y+7;y++) townSetBlock(dimension,0,y,0,"minecraft:water");

  // Replace moss beds with soil, stone edging and flowers.
  townFill(dimension,22,TOWN_BASE_Y,34,36,TOWN_BASE_Y,48,"minecraft:dirt");
  for(const [x,z,id] of [[23,38,"minecraft:cornflower"],[27,38,"minecraft:poppy"],[31,38,"minecraft:azure_bluet"],[35,38,"minecraft:dandelion"],[23,44,"minecraft:oxeye_daisy"],[35,44,"minecraft:allium"]]) townSetBlock(dimension,x,TOWN_BASE_Y+1,z,id);
  for(const [x,z] of [[-8,-5],[8,-5],[-8,5],[8,5]]){
    townFill(dimension,x,TOWN_BASE_Y+1,z,x+2,TOWN_BASE_Y+1,z+2,"minecraft:stone_bricks");
    townSetBlock(dimension,x+1,TOWN_BASE_Y+2,z+1,"minecraft:poppy");
  }

  // Restrained windows, timber framing, wall lamps and street life.
  for(const [cx,cz,w,d,h,frame] of buildings){
    const x1=cx-Math.floor(w/2),x2=cx+Math.floor(w/2),z2=cz+Math.floor(d/2);
    for(const x of [x1,x2]) for(const z of [cz-Math.floor(d/2),z2]) townFill(dimension,x,TOWN_BASE_Y+1,z,x,TOWN_BASE_Y+h,z,frame);
    const wy=TOWN_BASE_Y+Math.max(3,Math.floor(h/2));
    for(const x of [cx-3,cx+3]){
      townSetBlock(dimension,x,wy,z2+1,"minecraft:glass_pane");
      townSetBlock(dimension,x,wy-1,z2+1,"minecraft:stone_bricks");
      townSetBlock(dimension,x,TOWN_BASE_Y+3,z2+1,"minecraft:lantern");
    }
  }
  for(const [x,z] of [[-82,-48],[-82,48],[82,-48],[82,48],[-48,-82],[48,-82],[-48,82],[48,82]]) buildTownDecorativeTree(dimension,x,z,5);
  for(const [x,z] of [[-12,-12],[12,-12],[-12,12],[12,12],[-24,-20],[24,-20],[-24,20],[24,20]]) buildTownBench(dimension,x,z);
  for(const z of [-80,-60,-36,36,60,80]){buildTownLampPost(dimension,-4,z);buildTownLampPost(dimension,4,z);}
  for(const x of [-80,-60,-36,36,60,80]){buildTownLampPost(dimension,x,-4);buildTownLampPost(dimension,x,4);}

  world.setDynamicProperty(TOWN_STYLE_VERSION_KEY,7);
  console.warn("[Town] 마을 외관 v7 업그레이드 완료");
}

function findTownSurfaceY(dimension) { return 0; }
function startTownGeneration() {
  try {
    if (world.getDynamicProperty(TOWN_GENERATED_KEY) === true) {
      TOWN_BASE_Y = 0;
      if (world.getDynamicProperty(TOWN_STYLE_VERSION_KEY) < 7) {
        const dimension = world.getDimension("overworld");
        system.runTimeout(() => {
          try { applyTownMedievalStyleUpgrade(dimension); }
          catch (error) { console.warn(`[Town] 외관 업그레이드 실패: ${error}`); }
        }, 80);
      }
      return;
    }
    if (TOWN_GENERATION_RUNNING) return;
    TOWN_GENERATION_RUNNING = true;
    const dimension = world.getDimension("overworld");
    // 생성 중 오류가 나면 다음 접속 때 재시도할 수 있도록 마지막에 완료 플래그를 기록한다.
    system.runTimeout(() => {
      try {
        TOWN_BASE_Y = 0;
        world.setDynamicProperty(TOWN_BASE_Y_KEY, 0);
        buildTownGenerator();
        applyTownMedievalStyleUpgrade(dimension);
      } catch (error) {
        TOWN_GENERATION_RUNNING = false;
        console.warn(`[Town] 마을 생성 실패: ${error}`);
      }
    }, 60);
  } catch (error) {
    console.warn(`[Town] 생성 예약 실패: ${error}`);
  }
}

function teleportToTown(player) {
  try {
    player.teleport({ x: 0.5, y: TOWN_BASE_Y + 2, z: 12.5 }, {
      dimension: world.getDimension("overworld"),
      facingLocation: { x: 0.5, y: TOWN_BASE_Y + 2, z: 0.5 }
    });
    player.sendMessage("§a[마을 귀환] §f중앙 마을 광장으로 이동했습니다.");
  } catch (error) {
    player.sendMessage("§c마을 귀환에 실패했습니다. 잠시 후 다시 시도하세요.");
    console.warn(`[Town] 귀환 실패: ${error}`);
  }
}

function handleTownFirstSpawn(player, initialSpawn) {
  if (!initialSpawn) return;
  startTownGeneration();
  let checks = 0;
  const waitForTown = () => {
    if (world.getDynamicProperty(TOWN_GENERATED_KEY) === true &&
        world.getDynamicProperty(TOWN_STYLE_VERSION_KEY) >= 8) {
      try { teleportToTown(player); } catch {}
      return;
    }
    checks++;
    if (checks < 240) system.runTimeout(waitForTown, 20);
    else player.sendMessage("§e[마을] 생성이 아직 진행 중입니다. 잠시 후 /scriptevent town:return 로 이동하세요.");
  };
  system.runTimeout(waitForTown, 20);
}

function showTownBalance(player) {
  player.sendMessage(`§6[보유 자금] §e${getTownMoney(player)}G`);
}
function getItemCount(inventory, typeId) {
  let count = 0;
  for (let i = 0; i < inventory.size; i++) {
    const item = inventory.getItem(i);
    if (item?.typeId === typeId) count += item.amount;
  }
  return count;
}
function removeItemsFromInventory(inventory, typeId, amount) {
  if (getItemCount(inventory, typeId) < amount) return false;
  let remaining = amount;
  for (let i = 0; i < inventory.size && remaining > 0; i++) {
    const item = inventory.getItem(i);
    if (!item || item.typeId !== typeId) continue;
    const take = Math.min(remaining, item.amount);
    if (take === item.amount) inventory.setItem(i, undefined);
    else {
      item.amount -= take;
      inventory.setItem(i, item);
    }
    remaining -= take;
  }
  return remaining === 0;
}
function showTownTradeQuantity(player, shopId, mode, itemData) {
  const [typeId, name, basePrice, customName] = itemData;
  const inventory = player.getComponent("minecraft:inventory")?.container;
  if (!inventory) return;
  const marketItem = getTownMarketItem(shopId, typeId);
  const count = mode === "buy" ? marketItem.stock : getItemCount(inventory, typeId);
  const price = getTownItemPrice(shopId, typeId, basePrice);
  const form = new ActionFormData()
    .title(TOWN_SHOPS[shopId].title + " · " + name)
    .body(mode === "buy"
      ? "가격: §e" + price + "G§r / 1개\n재고: §f" + count + "개\n보유 자금: §6" + getTownMoney(player) + "G"
      : "매입가: §e" + price + "G§r / 1개\n보유 수량: §f" + count + "개");
  form.button("1개");
  form.button("5개");
  form.button("10개");
  form.button("전부");
  form.button("취소");
  form.show(player).then(result => {
    if (result.canceled || result.selection === 4) return;
    const amount = result.selection === 0 ? 1 :
      result.selection === 1 ? 5 :
      result.selection === 2 ? 10 : count;
    if (amount < 1) return;
    const total = price * amount;
    if (mode === "buy") {
      if (marketItem.stock < amount) {
        player.sendMessage("§c상점 재고가 부족합니다.");
        return;
      }
      if (getTownMoney(player) < total) {
        player.sendMessage("§c자금이 부족합니다.");
        return;
      }
      const purchasedItem = new ItemStack(typeId, amount);
      if (customName) purchasedItem.nameTag = customName;
      const leftover = inventory.addItem(purchasedItem);
      if (leftover) {
        player.sendMessage("§c인벤토리 공간이 부족합니다.");
        return;
      }
      changeTownMoney(player, -total);
      recordTownTrade(shopId, typeId, amount, "buy");
      player.sendMessage("§a구매 완료: " + name + " x" + amount + " · -" + total + "G");
    } else {
      if (count < amount) {
        player.sendMessage("§c판매할 아이템 수량이 부족합니다.");
        return;
      }
      if (!removeItemsFromInventory(inventory, typeId, amount)) return;
      changeTownMoney(player, total);
      recordTownTrade(shopId, typeId, amount, "sell");
      player.sendMessage("§a판매 완료: " + name + " x" + amount + " · +" + total + "G");
    }
  });
}
function showTownShopMenu(player, shopId, mode = "main") {
  const shop = TOWN_SHOPS[shopId];
  if (!shop) return;
  if (shopId === "seeds" && getJob(player) !== "farmer" && mode === "sell") {
    player.sendMessage("§c농산물상에는 농부만 농산물을 판매할 수 있습니다.");
    return;
  }
  if (mode === "main") {
    const form = new ActionFormData().title(`§6${shop.title}`)
      .body(`${shop.greeting}\n\n보유 자금: §e${getTownMoney(player)}G`);
    if (shop.sells.length) form.button("§a물품 구매");
    if (shop.buys.length) form.button("§e물품 판매");
    if (shopId === "general") form.button("§d탐험 지도 열람");
    form.button("§7닫기");
    form.show(player).then(r => {
      if (r.canceled) return;
      let index = 0;
      if (shop.sells.length) {
        if (r.selection === index++) { showTownShopMenu(player, shopId, "buy"); return; }
      }
      if (shop.buys.length) {
        if (r.selection === index++) { showTownShopMenu(player, shopId, "sell"); return; }
      }
      if (shopId === "general" && r.selection === index) {
        showExplorerMapAccess(player);
      }
    });
    return;
  }
  const items = mode === "buy" ? shop.sells : shop.buys;
  if (!items.length) return;
  const form = new ActionFormData().title(`§6${shop.title} · ${mode === "buy" ? "구매" : "판매"}`)
    .body(mode === "buy" ? "구매할 품목을 선택하세요." : "판매할 품목을 선택하세요.");
  for (const [id, name, price] of items) {
    const shownPrice = getTownItemPrice(shopId, id, price);
    const stockText = mode === "buy" ? " · 재고 " + getTownMarketItem(shopId, id).stock : "";
    form.button(`${name}\n§e${shownPrice}G / 개${stockText}`);
  }
  form.button("§7뒤로");
  form.show(player).then(r => {
    if (r.canceled) return;
    if (r.selection === items.length) { showTownShopMenu(player, shopId); return; }
    if (items[r.selection]) showTownTradeQuantity(player, shopId, mode, items[r.selection]);
  });
}

function showInnMenu(player) {
  const fatigue = typeof getFatigueState === "function" ? getFatigueState(player).value : 0;
  const cost = 10;
  const form = new ActionFormData().title("§6여관")
    .body(`휴식하면 피로도를 100 회복합니다.\n현재 피로도: §e${Math.round(fatigue)} / 100\n이용료: §6${cost}G`)
    .button("§a휴식하기")
    .button("§7나가기");
  form.show(player).then(r => {
    if (r.canceled || r.selection !== 0) return;
    if (getTownMoney(player) < cost) {
      player.sendMessage("§c여관 이용료 10G가 필요합니다.");
      return;
    }
    changeTownMoney(player, -cost);
    if (typeof setPlayerFatigue === "function") setPlayerFatigue(player, 0);
    else {
      const state = getFatigueState(player);
      state.value = 0;
      state.exhaustionTicks = 0;
      if (typeof saveFatigueData === "function") saveFatigueData();
    }
    player.sendMessage("§a여관에서 충분히 휴식했습니다. 피로도가 회복되었습니다.");
  });
}

function showRepairNpc(player) {
  if (getJob(player) !== "smith" || getJobLevel(player, "smith") < 20) {
    player.sendMessage("§c수리점은 대장장이 Lv.20 '장비 수리 기술' 해금 후 이용할 수 있습니다.");
    return;
  }
  player.sendMessage("§a장비 수리 기술이 해금되었습니다. 수리점 내 모루와 숫돌을 이용하세요.");
}
function showExplorerMapAccess(player) {
  const data = loadExplorerMapData();
  const creators = Object.keys(data).filter(id => id !== player.id && data[id]);
  const own = Boolean(data[player.id]);
  const form = new ActionFormData().title("§d탐험 지도")
    .body("탐험가가 방문한 지역이 기록된 지도입니다. 다른 탐험가의 지도 이용권은 40G입니다.");
  if (own) form.button("§a내 탐험 지도 · " + (data[player.id].cells?.length || 0) + "구역");
  for (const id of creators) {
    const shared = (data[id].shared || []).includes(player.id);
    form.button((shared ? "§a열람" : "§e40G 구매") + " · 탐험가 지도 (" + (data[id].cells?.length || 0) + "구역)");
  }
  form.button("§7닫기");
  form.show(player).then(result => {
    if (result.canceled) return;
    if (own && result.selection === 0) {
      showExplorerMap(player, player.id);
      return;
    }
    const creator = creators[result.selection - (own ? 1 : 0)];
    if (!creator) return;
    const row = data[creator];
    if ((row.shared || []).includes(player.id)) {
      showExplorerMap(player, creator);
      return;
    }
    if (getTownMoney(player) < 40) {
      player.sendMessage("§c탐험 지도 이용권은 40G입니다.");
      return;
    }
    changeTownMoney(player, -40);
    if (!Array.isArray(row.shared)) row.shared = [];
    row.shared.push(player.id);
    saveExplorerMapData(data);
    player.sendMessage("§a탐험 지도 이용권을 구매했습니다.");
    showExplorerMap(player, creator);
  });
}
function loadExplorerMapData() {
  try {
    const raw = world.getDynamicProperty(TOWN_MAP_KEY);
    return typeof raw === "string" && raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}
function saveExplorerMapData(data) {
  try { world.setDynamicProperty(TOWN_MAP_KEY, JSON.stringify(data)); } catch {}
}
function showExplorerMap(player, creatorId) {
  const data = loadExplorerMapData();
  const map = data[creatorId];
  if (!map) return;
  const cells = new Set(map.cells || []);
  const centerX = Math.floor(player.location.x / 32);
  const centerZ = Math.floor(player.location.z / 32);
  const rows = [];
  for (let dz = -8; dz <= 8; dz++) {
    let line = "";
    for (let dx = -16; dx <= 16; dx++) {
      const key = `${centerX + dx},${centerZ + dz}`;
      line += cells.has(key) ? "§a■" : "§0·";
    }
    rows.push(line);
  }
  const form = new ActionFormData().title("§d탐험가 지도")
    .body(`§7초록색: 탐험가가 방문한 구역 / 회색: 미탐험\n§7지도 제작자 ID: ${creatorId}\n\n${rows.join("\n")}`)
    .button("§7닫기");
  form.show(player).catch(() => {});
}
function showGuildMenu(player) {
  const form = new ActionFormData().title("§6모험가 길드")
    .body(`직업: ${getJob(player) ? JOB_INFO[getJob(player)].name : "미선택"}\n보유 자금: §e${getTownMoney(player)}G\n\n직업 선택 종이를 사용하면 직업 메뉴를 열 수 있습니다.`)
    .button("§e직업 메뉴 열기")
    .button("§6보유 자금 확인")
    .button("§7닫기");
  form.show(player).then(r => {
    if (r.canceled) return;
    if (r.selection === 0) showJobSelectMenu(player);
    if (r.selection === 1) showTownBalance(player);
  });
}

// 직업 선택 성공 시 최초 1회 30G 지급
// 기존 setJob()에서 호출한다.


// Town NPC interactions and player services
function openTownNpcMenu(player, target) {
  const tags = target.getTags();
  if (tags.includes("town_npc_mineral")) showTownShopMenu(player, "mineral");
  else if (tags.includes("town_npc_seeds")) showTownShopMenu(player, "seeds");
  else if (tags.includes("town_npc_food")) showTownShopMenu(player, "food");
  else if (tags.includes("town_npc_general")) showTownShopMenu(player, "general");
  else if (tags.includes("town_npc_inn")) showInnMenu(player);
  else if (tags.includes("town_npc_repair")) showRepairNpc(player);
  else if (tags.includes("town_npc_guild")) showGuildMenu(player);
}
world.beforeEvents.playerInteractWithEntity.subscribe((event) => {
  const player = event.player;
  const target = event.target;
  if (!player || !target || !target.hasTag(TOWN_NPC_TAG)) return;
  event.cancel = true;
  system.run(() => {
    try { openTownNpcMenu(player, target); } catch {}
  });
});

system.runInterval(() => {
  let changed = false;
  const data = loadExplorerMapData();
  for (const player of world.getAllPlayers()) {
    if (getJob(player) !== "explorer") continue;
    const x = Math.floor(player.location.x / 32);
    const z = Math.floor(player.location.z / 32);
    if (!data[player.id]) data[player.id] = { cells: [], shared: [] };
    if (!Array.isArray(data[player.id].cells)) data[player.id].cells = [];
    const key = x + "," + z;
    if (!data[player.id].cells.includes(key)) {
      data[player.id].cells.push(key);
      changed = true;
      player.sendMessage("§d[탐험 지도] §f새로운 지역이 지도에 기록되었습니다.");
    }
  }
  if (changed) saveExplorerMapData(data);
}, 20);

world.beforeEvents.playerPlaceBlock.subscribe((event) => {
  if (!isTownFarmLocation(event.block.location)) return;
  if (getJob(event.player) !== "farmer") {
    event.cancel = true;
    notify(event.player, "§c[농부 전용 구역] 이 농장은 농부만 이용할 수 있습니다.");
  }
});

world.afterEvents.playerSpawn.subscribe((event) => {
  if (event.initialSpawn) handleTownFirstSpawn(event.player, true);
});

world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
  if (!isTownRepairBlock(event.block)) return;
  if (getJob(event.player) !== "smith" || getJobLevel(event.player, "smith") < 20) {
    event.cancel = true;
    notify(event.player, "§c수리점은 대장장이 Lv.20에 해금됩니다.");
  }
});

system.afterEvents.scriptEventReceive.subscribe((event) => {
  const player = event.sourceEntity;
  if (player && player.typeId === "minecraft:player") {
    if (event.id === "town:return") teleportToTown(player);
    if (event.id === "town:balance") showTownBalance(player);
  }
});
