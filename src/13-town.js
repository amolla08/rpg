// ========================================
// 중앙 마을 / 화폐 / 상점 / 귀환 / 시설 시스템
// 마을 중심: 오버월드 (0, 0), 기본 구역: 200x200
// ========================================

const TOWN_CENTER = { x: 0, z: 0 };
const TOWN_HALF_SIZE = 100;
let TOWN_BASE_Y = 70;
let TOWN_GENERATION_RUNNING = false;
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
function buildTownRoad(dimension, x1, z1, x2, z2, width = 5) {
  const half = Math.floor(width / 2);
  const minX = x1 === x2 ? x1 - half : Math.min(x1, x2);
  const maxX = x1 === x2 ? x1 + half : Math.max(x1, x2);
  const minZ = z1 === z2 ? z1 - half : Math.min(z1, z2);
  const maxZ = z1 === z2 ? z1 + half : Math.max(z1, z2);
  for (let x = minX; x <= maxX; x++) {
    for (let z = minZ; z <= maxZ; z++) {
      townSetBlock(dimension, x, TOWN_BASE_Y, z, "minecraft:stone_bricks");
      townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:air");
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

function applyTownMedievalStyleUpgrade(dimension) {
  if (world.getDynamicProperty(TOWN_STYLE_VERSION_KEY) >= 6) return;
  // 기존 건물의 위치와 기능은 유지하고, 정면 창문·벽등·목재 장식만 덧붙인다.
  const fronts = [
    [0, -40, 0, 8], [0, 54, 0, 6],
    [38, -23, 5, 5], [58, -23, 5, 5],
    [38, 33, 5, 5], [58, 33, 5, 5],
    [-58, -27, 7, 7], [64, 57, 5, 5], [-68, 80, 5, 5]
  ];
  for (const [cx, z, halfWidth, height] of fronts) {
    const y = TOWN_BASE_Y + Math.max(3, Math.floor(height / 2));
    if (halfWidth >= 5) {
      buildTownWindow(dimension, cx - 3, y, z);
      buildTownWindow(dimension, cx + 3, y, z);
    }
    townSetBlock(dimension, cx, TOWN_BASE_Y + 3, z, "minecraft:lantern");
    townSetBlock(dimension, cx - halfWidth + 1, TOWN_BASE_Y + 2, z, "minecraft:stripped_spruce_log");
    townSetBlock(dimension, cx + halfWidth - 1, TOWN_BASE_Y + 2, z, "minecraft:stripped_spruce_log");
  }

  // 주요 도로 가장자리에 일정한 간격으로 가로등을 배치한다.
  for (const z of [-80, -60, -36, 36, 60, 80]) {
    buildTownLampPost(dimension, -4, z);
    buildTownLampPost(dimension, 4, z);
  }
  for (const x of [-80, -60, -36, 36, 60, 80]) {
    buildTownLampPost(dimension, x, -4);
    buildTownLampPost(dimension, x, 4);
  }

  // 시장 노점 거리: 상점 기능과 기존 상점 건물은 그대로 유지한다.
  for (const [cx, wool] of [[23, "minecraft:red_wool"], [30, "minecraft:yellow_wool"], [37, "minecraft:blue_wool"]]) {
    for (let x = cx - 2; x <= cx + 2; x++) {
      townSetBlock(dimension, x, TOWN_BASE_Y, -12, "minecraft:spruce_planks");
      townSetBlock(dimension, x, TOWN_BASE_Y, -8, "minecraft:spruce_planks");
    }
    for (let z = -12; z <= -8; z++) {
      townSetBlock(dimension, cx - 2, TOWN_BASE_Y, z, "minecraft:spruce_planks");
      townSetBlock(dimension, cx + 2, TOWN_BASE_Y, z, "minecraft:spruce_planks");
      townSetBlock(dimension, cx - 2, TOWN_BASE_Y + 1, z, "minecraft:oak_fence");
      townSetBlock(dimension, cx + 2, TOWN_BASE_Y + 1, z, "minecraft:oak_fence");
    }
    townFill(dimension, cx - 2, TOWN_BASE_Y + 3, -12, cx + 2, TOWN_BASE_Y + 3, -8, wool);
    townSetBlock(dimension, cx, TOWN_BASE_Y + 1, -10, "minecraft:barrel");
    townSetBlock(dimension, cx, TOWN_BASE_Y + 2, -10, "minecraft:lantern");
  }

  // 작은 정원과 휴식 공간. 농장·수리점·기존 도로 구역은 건드리지 않는다.
  townFill(dimension, 22, TOWN_BASE_Y, 34, 36, TOWN_BASE_Y, 48, "minecraft:moss_block");
  for (let x = 24; x <= 34; x += 5) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, 36, "minecraft:oak_leaves");
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, 46, "minecraft:oak_leaves");
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, 41, "minecraft:flowering_azalea_leaves");
  }
  for (const [x, z, flower] of [
    [23, 38, "minecraft:cornflower"], [27, 38, "minecraft:poppy"],
    [31, 38, "minecraft:azure_bluet"], [35, 38, "minecraft:dandelion"],
    [23, 44, "minecraft:oxeye_daisy"], [35, 44, "minecraft:allium"]
  ]) townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, flower);
  for (const x of [25, 33]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, 41, "minecraft:spruce_stairs");
    townSetBlock(dimension, x, TOWN_BASE_Y + 2, 41, "minecraft:lantern");
  }
  // 광장 분수 주변을 장식해 중앙 랜드마크를 더 뚜렷하게 만든다.
  for (const [x, z] of [[-5,-5],[-5,5],[5,-5],[5,5]]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:stone_brick_stairs");
    townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:lantern");
  }
  for (const [x, z] of [[-7,-7],[-7,7],[7,-7],[7,7]]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:chiseled_stone_bricks");
  }

  // 건물 지붕에 처마·굴뚝·깃발을 추가한다. 출입구와 NPC 위치는 비워 둔다.
  const roofDetails = [
    [-8,-48,8], [8,-48,8], [-7,48,6], [7,48,6],
    [32,-28,5], [44,-28,5], [52,-28,5], [64,-28,5],
    [32,28,5], [44,28,5], [52,28,5], [64,28,5],
    [-68,-35,7], [-48,-35,7], [58,52,5], [70,52,5],
    [-74,75,5], [-62,75,5]
  ];
  for (const [x, z, h] of roofDetails) {
    townSetBlock(dimension, x, TOWN_BASE_Y + h + 1, z, "minecraft:dark_oak_slab");
    townSetBlock(dimension, x, TOWN_BASE_Y + h + 2, z, "minecraft:campfire");
    townSetBlock(dimension, x, TOWN_BASE_Y + h + 3, z, "minecraft:stone_brick_wall");
  }

  // 상점 앞 화분과 벽등으로 거리의 생활감을 높인다.
  for (const [x, z] of [[32,-22],[44,-22],[52,-22],[64,-22],
    [32,34],[44,34],[52,34],[64,34],[-68,-25],[-48,-25],[58,58],[70,58]]) {
    buildTownPlanter(dimension, x, z);
  }

  // 광장과 외곽 빈 공간에 가로수·벤치를 배치한다.
  for (const [x, z] of [[78,-72],[-78,-72],[78,72],[-78,72]]) {
    buildTownDecorativeTree(dimension, x, z, 5);
  }
  for (const [x, z] of [[-12,-12],[12,-12],[-12,12],[12,12]]) {
    buildTownBench(dimension, x, z);
  }

  // 길드·여관·대장간 앞에 직업/휴식 구역을 구분하는 장식 기둥을 추가한다.
  for (const [x, z, banner] of [
    [-12,-48,"minecraft:blue_wool"], [12,-48,"minecraft:blue_wool"],
    [-10,48,"minecraft:red_wool"], [10,48,"minecraft:red_wool"],
    [-72,-35,"minecraft:orange_wool"], [-44,-35,"minecraft:orange_wool"]
  ]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:stone_brick_wall");
    townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:oak_fence");
    townSetBlock(dimension, x, TOWN_BASE_Y + 3, z, banner);
    townSetBlock(dimension, x, TOWN_BASE_Y + 4, z, "minecraft:lantern");
  }


  // v4: 물이 새지 않는 석조 분수와 상자형 건물 실루엣 개선
  // 분수 바닥과 가장자리를 먼저 비우고, 2블록 높이의 연속된 테두리로 물을 가둔다.
  townFill(dimension, -5, TOWN_BASE_Y + 1, -5, 5, TOWN_BASE_Y + 4, 5, "minecraft:air");
  townFill(dimension, -5, TOWN_BASE_Y + 1, -5, 5, TOWN_BASE_Y + 1, 5, "minecraft:polished_andesite");
  for (let x = -4; x <= 4; x++) {
    for (let z = -4; z <= 4; z++) {
      if (Math.abs(x) === 4 || Math.abs(z) === 4) {
        townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:stone_bricks");
        townSetBlock(dimension, x, TOWN_BASE_Y + 3, z, "minecraft:stone_brick_wall");
      } else {
        townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:water");
      }
    }
  }
  // 중앙 조각상 받침은 수면 위로 올리고, 물은 테두리 안쪽 한 층에만 둔다.
  townFill(dimension, -1, TOWN_BASE_Y + 2, -1, 1, TOWN_BASE_Y + 2, 1, "minecraft:stone_bricks");
  townFill(dimension, -1, TOWN_BASE_Y + 3, -1, 1, TOWN_BASE_Y + 3, 1, "minecraft:chiseled_stone_bricks");
  townSetBlock(dimension, 0, TOWN_BASE_Y + 4, 0, "minecraft:sea_lantern");
  for (const [x, z] of [[-4,-4],[-4,4],[4,-4],[4,4]]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 4, z, "minecraft:lantern");
  }

  // 건물마다 넓은 처마와 층층이 올라가는 지붕을 얹어 평평한 상자 형태를 깨뜨린다.
  const townBuildings = [
    [0,-48,19,17,8,"minecraft:dark_oak_planks","minecraft:spruce_slab"],
    [0,48,15,13,6,"minecraft:dark_oak_planks","minecraft:spruce_slab"],
    [38,-28,13,11,5,"minecraft:dark_oak_planks","minecraft:oak_slab"],
    [58,-28,13,11,5,"minecraft:spruce_planks","minecraft:dark_oak_slab"],
    [38,28,13,11,5,"minecraft:dark_oak_planks","minecraft:brick_slab"],
    [58,28,13,11,5,"minecraft:oak_planks","minecraft:spruce_slab"],
    [-58,-35,21,17,7,"minecraft:deepslate_tiles","minecraft:deepslate_tile_slab"],
    [64,52,13,11,5,"minecraft:dark_oak_planks","minecraft:stone_brick_slab"],
    [-68,75,13,11,5,"minecraft:oak_planks","minecraft:spruce_slab"]
  ];
  for (const [cx, cz, width, depth, height, trim, roof] of townBuildings) {
    const halfW = Math.floor(width / 2);
    const halfD = Math.floor(depth / 2);
    const x1 = cx - halfW, x2 = cx + halfW;
    const z1 = cz - halfD, z2 = cz + halfD;
    // 굵은 모서리 기둥과 하단 띠로 벽면에 깊이감을 준다.
    for (const [x,z] of [[x1,z1],[x1,z2],[x2,z1],[x2,z2]]) {
      for (let y = 1; y <= height; y++) {
        townSetBlock(dimension, x, TOWN_BASE_Y + y, z, trim);
      }
    }
    for (let x = x1 + 1; x < x2; x++) {
      townSetBlock(dimension, x, TOWN_BASE_Y + 1, z1, trim);
      townSetBlock(dimension, x, TOWN_BASE_Y + 1, z2, trim);
    }
    // 3단 축소 지붕: 처마가 벽보다 넓고 꼭대기로 갈수록 좁아진다.
    for (let tier = 0; tier < 3; tier++) {
      const rx1 = x1 - 1 + tier;
      const rx2 = x2 + 1 - tier;
      const rz1 = z1 - 1 + tier;
      const rz2 = z2 + 1 - tier;
      const roofY = TOWN_BASE_Y + height + 1 + tier;
      for (let x = rx1; x <= rx2; x++) {
        for (let z = rz1; z <= rz2; z++) {
          townSetBlock(dimension, x, roofY, z, roof);
        }
      }
    }
    // 지붕 꼭대기 능선과 양 끝 장식
    townFill(dimension, cx - 1, TOWN_BASE_Y + height + 4, cz, cx + 1, TOWN_BASE_Y + height + 4, cz, trim);
    townSetBlock(dimension, cx, TOWN_BASE_Y + height + 5, cz, "minecraft:lantern");
    // 정면 현관 위 목재 박공 장식
    townSetBlock(dimension, cx, TOWN_BASE_Y + height, z2 + 1, trim);
    townSetBlock(dimension, cx - 1, TOWN_BASE_Y + height - 1, z2 + 1, trim);
    townSetBlock(dimension, cx + 1, TOWN_BASE_Y + height - 1, z2 + 1, trim);
  }


  // v5: 마을 전체를 중세 판타지 마을처럼 보이도록 재구성하는 외관 패스.
  // 상점/NPC/건물의 기준 좌표와 기능 블록은 옮기지 않는다.
  const detailedBuildings = [
    [0,-48,19,17,8,"minecraft:dark_oak_planks","minecraft:spruce_planks"],
    [0,48,15,13,6,"minecraft:dark_oak_planks","minecraft:dark_oak_planks"],
    [38,-28,13,11,5,"minecraft:dark_oak_planks","minecraft:oak_planks"],
    [58,-28,13,11,5,"minecraft:spruce_planks","minecraft:dark_oak_planks"],
    [38,28,13,11,5,"minecraft:dark_oak_planks","minecraft:brick_block"],
    [58,28,13,11,5,"minecraft:oak_planks","minecraft:spruce_planks"],
    [-58,-35,21,17,7,"minecraft:deepslate_tiles","minecraft:deepslate_tiles"],
    [64,52,13,11,5,"minecraft:dark_oak_planks","minecraft:stone_bricks"],
    [-68,75,13,11,5,"minecraft:oak_planks","minecraft:spruce_planks"]
  ];
  for (const [cx,cz,width,depth,height,frame,roof] of detailedBuildings) {
    const x1=cx-Math.floor(width/2), x2=cx+Math.floor(width/2);
    const z1=cz-Math.floor(depth/2), z2=cz+Math.floor(depth/2);
    // 기존 평지붕 위에 층층이 좁아지는 높은 박공지붕 능선을 만든다.
    townFill(dimension,x1-1,TOWN_BASE_Y+height+1,z1-1,x2+1,TOWN_BASE_Y+height+5,z2+1,"minecraft:air");
    for(let tier=0;tier<5;tier++){
      const left=x1-1+tier, right=x2+1-tier;
      if(left>right) break;
      const roofY=TOWN_BASE_Y+height+1+tier;
      townFill(dimension,left,roofY,z1-1,right,roofY,z2+1,roof);
      townSetBlock(dimension,left,roofY,z1-1,frame);
      townSetBlock(dimension,right,roofY,z1-1,frame);
      townSetBlock(dimension,left,roofY,z2+1,frame);
      townSetBlock(dimension,right,roofY,z2+1,frame);
    }
    // 정면 박공 테두리와 작은 다락 창문.
    for(let dx=-2;dx<=2;dx++){
      const y=TOWN_BASE_Y+height+1+Math.max(0,2-Math.abs(dx));
      townSetBlock(dimension,cx+dx,y,z2+1,frame);
    }
    townSetBlock(dimension,cx,TOWN_BASE_Y+height+2,z2+1,"minecraft:glass_pane");
    // 건물 모서리의 목재 기둥과 하부 석재 기단을 강조.
    for(const [x,z] of [[x1,z1],[x1,z2],[x2,z1],[x2,z2]]){
      townFill(dimension,x,TOWN_BASE_Y+1,z,x,TOWN_BASE_Y+height,z,frame);
      townSetBlock(dimension,x,TOWN_BASE_Y+1,z,"minecraft:stone_bricks");
    }
    // 후면과 측면에도 창문을 내어 어느 방향에서 봐도 입면이 단조롭지 않게 한다.
    const windowY=TOWN_BASE_Y+Math.max(3,Math.floor(height/2));
    for(const x of [cx-2,cx+2]){
      townSetBlock(dimension,x,windowY,z1,"minecraft:glass_pane");
      townSetBlock(dimension,x,windowY,z2,"minecraft:glass_pane");
    }
    for(const z of [cz-2,cz+2]){
      townSetBlock(dimension,x1,windowY,z,"minecraft:glass_pane");
      townSetBlock(dimension,x2,windowY,z,"minecraft:glass_pane");
    }
    // 처마 아래 따뜻한 벽등.
    townSetBlock(dimension,x1+1,TOWN_BASE_Y+height-1,z2+1,"minecraft:lantern");
    townSetBlock(dimension,x2-1,TOWN_BASE_Y+height-1,z2+1,"minecraft:lantern");
    // 지붕 뒤쪽 굴뚝과 연기 장식.
    const chimneyX=x2-1, chimneyZ=z1+2;
    townFill(dimension,chimneyX,TOWN_BASE_Y+height+2,chimneyZ,chimneyX+1,TOWN_BASE_Y+height+4,chimneyZ+1,"minecraft:bricks");
    townSetBlock(dimension,chimneyX,TOWN_BASE_Y+height+5,chimneyZ,"minecraft:campfire");
  }

  // 상점마다 서로 다른 차양과 진열대를 만들어 시장 거리의 개성을 살린다.
  const shopFronts=[
    [38,-22,"minecraft:yellow_wool","minecraft:barrel"],
    [58,-22,"minecraft:lime_wool","minecraft:hay_block"],
    [38,34,"minecraft:red_wool","minecraft:smoker"],
    [58,34,"minecraft:blue_wool","minecraft:chest"]
  ];
  for(const [cx,z,awning,display] of shopFronts){
    for(let x=cx-3;x<=cx+3;x++){
      townSetBlock(dimension,x,TOWN_BASE_Y+4,z,awning);
      townSetBlock(dimension,x,TOWN_BASE_Y+3,z,"minecraft:oak_fence");
    }
    townSetBlock(dimension,cx-2,TOWN_BASE_Y+1,z+1,display);
    townSetBlock(dimension,cx+2,TOWN_BASE_Y+1,z+1,"minecraft:barrel");
    townSetBlock(dimension,cx,TOWN_BASE_Y+1,z+1,"minecraft:oak_slab");
    townSetBlock(dimension,cx,TOWN_BASE_Y+2,z+1,"minecraft:lantern");
  }

  // 광장 바닥에 테두리·방향 무늬를 넣고, 분수로 이어지는 보행 동선을 강조한다.
  for(let i=-15;i<=15;i++){
    for(const edge of [-15,15]){
      townSetBlock(dimension,i,TOWN_BASE_Y,edge,"minecraft:polished_andesite");
      townSetBlock(dimension,edge,TOWN_BASE_Y,i,"minecraft:polished_andesite");
    }
  }
  for(let k=-2;k<=2;k++){
    townSetBlock(dimension,k,TOWN_BASE_Y,8,"minecraft:stone_bricks");
    townSetBlock(dimension,k,TOWN_BASE_Y,-8,"minecraft:stone_bricks");
    townSetBlock(dimension,8,TOWN_BASE_Y,k,"minecraft:stone_bricks");
    townSetBlock(dimension,-8,TOWN_BASE_Y,k,"minecraft:stone_bricks");
  }
  // 분수 주변은 낮은 화단과 꽃, 좌석으로 둘러싸되 물통과 스폰 동선은 막지 않는다.
  for(const [x,z] of [[-8,-5],[8,-5],[-8,5],[8,5]]){
    townFill(dimension,x,TOWN_BASE_Y+1,z,x+2,TOWN_BASE_Y+1,z+2,"minecraft:moss_block");
    townSetBlock(dimension,x,TOWN_BASE_Y+2,z,"minecraft:flowering_azalea_leaves");
    townSetBlock(dimension,x+1,TOWN_BASE_Y+2,z+1,"minecraft:poppy");
    townSetBlock(dimension,x+2,TOWN_BASE_Y+2,z+2,"minecraft:lantern");
  }

  // 길목의 생활 소품: 우물, 수레, 통, 건초 더미, 게시판.
  // 기존 도로 중심선과 NPC의 생성 좌표는 비워 둔다.
  const streetProps=[
    [-18,-34,"minecraft:barrel"],[18,-34,"minecraft:composter"],
    [-18,34,"minecraft:hay_block"],[18,34,"minecraft:barrel"],
    [-42,-18,"minecraft:cartography_table"],[-42,18,"minecraft:loom"],
    [74,-18,"minecraft:hay_block"],[74,18,"minecraft:barrel"],
    [-74,-52,"minecraft:composter"],[-74,52,"minecraft:barrel"],
    [24,-58,"minecraft:bookshelf"],[24,58,"minecraft:flower_pot"]
  ];
  for(const [x,z,id] of streetProps){
    townSetBlock(dimension,x,TOWN_BASE_Y+1,z,id);
    townSetBlock(dimension,x+1,TOWN_BASE_Y+1,z,"minecraft:oak_slab");
    townSetBlock(dimension,x,TOWN_BASE_Y+2,z+1,"minecraft:lantern");
  }

  // 외곽 길목을 따라 나무와 울타리 화단을 늘려 빈 땅을 줄인다.
  for(const [x,z] of [
    [-82,-48],[-82,48],[82,-48],[82,48],
    [-48,-82],[48,-82],[-48,82],[48,82],
    [-28,-68],[28,-68],[-28,68],[28,68]
  ]) buildTownDecorativeTree(dimension,x,z,6);
  for(const [x,z] of [[-24,-20],[24,-20],[-24,20],[24,20],[-56,0],[56,0]]){
    townSetBlock(dimension,x,TOWN_BASE_Y+1,z,"minecraft:stone_brick_wall");
    townSetBlock(dimension,x+1,TOWN_BASE_Y+1,z,"minecraft:stone_brick_wall");
    townSetBlock(dimension,x,TOWN_BASE_Y+2,z,"minecraft:oak_leaves");
    townSetBlock(dimension,x+1,TOWN_BASE_Y+2,z,"minecraft:flowering_azalea_leaves");
  }

  // v6: 건물의 평면적인 외관을 실제 돌출/후퇴 구조로 바꾼다.
  // 기존 건물 좌표, 내부 기능 블록, NPC 위치와 도로는 유지한다.
  const depthBuildings = [
    [0,-48,19,17,8,"minecraft:dark_oak_log","minecraft:stone_bricks"],
    [0,48,15,13,6,"minecraft:spruce_log","minecraft:stone_bricks"],
    [38,-28,13,11,5,"minecraft:dark_oak_log","minecraft:stone_bricks"],
    [58,-28,13,11,5,"minecraft:spruce_log","minecraft:stone_bricks"],
    [38,28,13,11,5,"minecraft:dark_oak_log","minecraft:stone_bricks"],
    [58,28,13,11,5,"minecraft:oak_log","minecraft:stone_bricks"],
    [-58,-35,21,17,7,"minecraft:deepslate_bricks","minecraft:polished_deepslate"],
    [64,52,13,11,5,"minecraft:dark_oak_log","minecraft:stone_bricks"],
    [-68,75,13,11,5,"minecraft:oak_log","minecraft:stone_bricks"]
  ];

  for (const [cx,cz,width,depth,height,beam,base] of depthBuildings) {
    const x1=cx-Math.floor(width/2), x2=cx+Math.floor(width/2);
    const z1=cz-Math.floor(depth/2), z2=cz+Math.floor(depth/2);
    const eaveY=TOWN_BASE_Y+height;

    // 외벽보다 한 칸 돌출된 석재 기단.
    townFill(dimension,x1-1,TOWN_BASE_Y,z1-1,x2+1,TOWN_BASE_Y,z2+1,base);
    townFill(dimension,x1-1,TOWN_BASE_Y+1,z1-1,x2+1,TOWN_BASE_Y+1,z2+1,"minecraft:stone_bricks");

    // 굵은 모서리·중앙 기둥과 벽 상하 띠로 입면을 입체화.
    for (const x of [x1,x1+Math.floor(width/2),x2]) {
      for (const z of [z1,z2]) {
        townFill(dimension,x,TOWN_BASE_Y+1,z,x,eaveY,z,beam);
      }
    }
    for (const z of [z1,z2]) {
      for (let x=x1+1;x<x2;x++) {
        townSetBlock(dimension,x,TOWN_BASE_Y+1,z,base);
        townSetBlock(dimension,x,eaveY-1,z,beam);
      }
    }

    // 정면 현관은 벽을 안쪽으로 파고 좌우 기둥과 돌출 처마를 둔다.
    const porchZ=z2+1;
    townFill(dimension,cx-2,TOWN_BASE_Y+1,z2,cx+2,TOWN_BASE_Y+3,z2,"minecraft:air");
    for (const x of [cx-2,cx+2]) {
      townFill(dimension,x,TOWN_BASE_Y+1,porchZ,x,TOWN_BASE_Y+4,porchZ,beam);
    }
    townFill(dimension,cx-3,TOWN_BASE_Y+4,porchZ,cx+3,TOWN_BASE_Y+4,porchZ+1,beam);
    townFill(dimension,cx-3,TOWN_BASE_Y+5,porchZ,cx+3,TOWN_BASE_Y+5,porchZ+1,"minecraft:stone_brick_stairs");

    // 창문 테두리와 창턱을 벽보다 앞으로 돌출시킨다.
    const wy=TOWN_BASE_Y+Math.max(3,Math.floor(height/2));
    for (const x of [cx-4,cx+4]) {
      townSetBlock(dimension,x,wy-1,porchZ,"minecraft:stone_bricks");
      townSetBlock(dimension,x,wy,porchZ,"minecraft:glass_pane");
      townSetBlock(dimension,x,wy+1,porchZ,beam);
      townSetBlock(dimension,x-1,wy,porchZ,beam);
      townSetBlock(dimension,x+1,wy,porchZ,beam);
    }

    // 벽 위의 지붕만 다시 쌓아 처마-중간 경사-능선의 박공지붕 실루엣을 만든다.
    townFill(dimension,x1-2,eaveY+1,z1-2,x2+2,eaveY+6,z2+2,"minecraft:air");
    for (let tier=0;tier<4;tier++) {
      const roofY=eaveY+1+tier;
      const rx1=x1-2+tier, rx2=x2+2-tier;
      townFill(dimension,rx1,roofY,z1-2,rx2,roofY,z2+2,"minecraft:spruce_planks");
      townFill(dimension,rx1,roofY,z1-2,rx1,roofY,z2+2,beam);
      townFill(dimension,rx2,roofY,z1-2,rx2,roofY,z2+2,beam);
    }
    townFill(dimension,cx-1,eaveY+5,z1-1,cx+1,eaveY+5,z2+1,beam);
    townSetBlock(dimension,cx,eaveY+6,cz,"minecraft:lantern");
  }

  // 시계탑은 기존 좌표에 석재 하부·목재 상부·돌출된 네 면 시계판을 더한다.
  townFill(dimension,9,TOWN_BASE_Y+1,-6,14,TOWN_BASE_Y+4,-1,"minecraft:stone_bricks");
  townFill(dimension,10,TOWN_BASE_Y+5,-5,13,TOWN_BASE_Y+15,-2,"minecraft:spruce_planks");
  for (const [x,z,dx,dz] of [
    [11,-6,0,-1],[11,-1,0,1],[9,-3,-1,0],[14,-3,1,0]
  ]) {
    townSetBlock(dimension,x,TOWN_BASE_Y+10,z,"minecraft:gold_block");
    townSetBlock(dimension,x+dx,TOWN_BASE_Y+10,z+dz,"minecraft:gold_block");
  }
  townFill(dimension,9,TOWN_BASE_Y+16,-6,14,TOWN_BASE_Y+16,-1,"minecraft:dark_oak_planks");
  townFill(dimension,10,TOWN_BASE_Y+17,-5,13,TOWN_BASE_Y+17,-2,"minecraft:spruce_planks");
  townFill(dimension,11,TOWN_BASE_Y+18,-4,12,TOWN_BASE_Y+18,-3,"minecraft:dark_oak_planks");
  for (const [x,z] of [[9,-6],[14,-6],[9,-1],[14,-1]]) {
    townSetBlock(dimension,x,TOWN_BASE_Y+5,z,"minecraft:stone_brick_wall");
    townSetBlock(dimension,x,TOWN_BASE_Y+6,z,"minecraft:lantern");
  }

  world.setDynamicProperty(TOWN_STYLE_VERSION_KEY, 6);
  console.warn("[Town] 마을 입체 건축·박공지붕·시계탑 v6 업그레이드 완료");
}

function findTownSurfaceY(dimension) {
  for (let y = 319; y >= -63; y--) {
    try {
      const block = dimension.getBlock({ x: 0, y, z: 0 });
      if (block && block.typeId !== "minecraft:air" && block.typeId !== "minecraft:water" && block.typeId !== "minecraft:lava") return y + 1;
    } catch {}
  }
  return 70;
}
function startTownGeneration() {
  try {
    if (world.getDynamicProperty(TOWN_GENERATED_KEY) === true) {
      const savedY = world.getDynamicProperty(TOWN_BASE_Y_KEY);
      if (typeof savedY === "number") TOWN_BASE_Y = savedY;
      if (world.getDynamicProperty(TOWN_STYLE_VERSION_KEY) !== 6) {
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
        TOWN_BASE_Y = findTownSurfaceY(dimension);
        world.setDynamicProperty(TOWN_BASE_Y_KEY, TOWN_BASE_Y);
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
  system.runTimeout(() => {
    try {
      teleportToTown(player);
    } catch {}
  }, 80);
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
