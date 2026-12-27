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

function townSetBlock(d,x,y,z,id){
  try{const b=d.getBlock({x,y,z});if(!b)return false;b.setType(id);return true;}
  catch(e){console.warn("[TownBuild] "+x+","+y+","+z+" "+id+" "+e);return false;}
}
function spawnTownNpc(dimension, shopId, x, z, name) {
  try {
    const y = TOWN_BASE_Y + 1;
    const existing = dimension.getEntities({ tags: ["town_npc_" + shopId] });
    if (existing.length) {
      existing[0].teleport({ x: x + 0.5, y, z: z + 0.5 });
      for (let i = 1; i < existing.length; i++) {
        try { existing[i].remove(); } catch {}
      }
      return;
    }
    const npc = dimension.spawnEntity("minecraft:villager_v2", { x: x + 0.5, y, z: z + 0.5 });
    npc.nameTag = "§6[" + name + "]§r";
    npc.addTag(TOWN_NPC_TAG);
    npc.addTag("town_npc_" + shopId);
    npc.addTag("rpg_town_protected");
    npc.triggerEvent("minecraft:become_farmer");
  } catch (error) {
    console.warn("[Town] NPC 생성/이동 실패(" + shopId + "): " + error);
  }
}
function townSetStair(d,x,y,z,id,facing,upsideDown=false){
  try{
    const dir=facing==="east"?0:facing==="west"?1:facing==="south"?2:3;
    d.getBlock({x,y,z}).setPermutation(BlockPermutation.resolve(id,{"weirdo_direction":dir,"upside_down_bit":upsideDown}));
    return true;
  }catch(e){console.warn("[TownBuild] 계단 방향 설정 실패 "+e);return townSetBlock(d,x,y,z,id);}
}
function* townFillGen(d,x1,y1,z1,x2,y2,z2,id){
  let n=0;for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)
  for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)
  for(let z=Math.min(z1,z2);z<=Math.max(z1,z2);z++){townSetBlock(d,x,y,z,id);if(++n%180===0)yield;}
}
function townFindGroundY(d,x,z){
  for(let y=80;y>=-63;y--){try{const b=d.getBlock({x,y,z});if(!b)continue;
    if(["minecraft:air","minecraft:cave_air","minecraft:void_air","minecraft:water","minecraft:lava",
      "minecraft:oak_leaves","minecraft:birch_leaves","minecraft:spruce_leaves"].includes(b.typeId))continue;
    return y;}catch{}}
  return 0;
}
function* buildTownRoadGen(d,x1,z1,x2,z2,width=5){
  const h=Math.floor(width/2),minX=x1===x2?x1-h:Math.min(x1,x2),maxX=x1===x2?x1+h:Math.max(x1,x2);
  const minZ=z1===z2?z1-h:Math.min(z1,z2),maxZ=z1===z2?z1+h:Math.max(z1,z2);let n=0;
  for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
    const y=townFindGroundY(d,x,z);townSetBlock(d,x,y,z,"minecraft:dirt_path");
    townSetBlock(d,x,y+1,z,"minecraft:air");townSetBlock(d,x,y+2,z,"minecraft:air");
    if(++n%80===0)yield;
  }
}
function* buildTownRoofGen(d,x1,z1,x2,z2,roofY,stair,plank){
  const half=Math.floor((x2-x1)/2);
  for(let layer=0;layer<=half;layer++){const y=roofY+layer,lx=x1-1+layer,rx=x2+1-layer;
    for(let z=z1-1;z<=z2+1;z++){
      townSetStair(d,lx,y,z,stair,"east");townSetStair(d,rx,y,z,stair,"west");
      townSetBlock(d,lx,y-1,z,plank);townSetBlock(d,rx,y-1,z,plank);
    }yield;
  }
  const ridge=Math.floor((x1+x2)/2);
  for(let z=z1-1;z<=z2+1;z++){townSetBlock(d,ridge,roofY+half,z,plank);townSetBlock(d,ridge,roofY+half+1,z,"minecraft:dark_oak_slab");}
  for(let k=0;k<=half;k++){for(const z of [z1,z2]){townSetBlock(d,x1+k,roofY+k,z,plank);townSetBlock(d,x2-k,roofY+k,z,plank);}yield;}
}
function* buildTownBuildingGen(d,cx,cz,w,depth,h,wall,roof,stair){
  const x1=cx-Math.floor(w/2),x2=cx+Math.floor(w/2),z1=cz-Math.floor(depth/2),z2=cz+Math.floor(depth/2);
  yield* townFillGen(d,x1-2,h+1,z1-2,x2+2,h+14,z2+2,"minecraft:air");
  yield* townFillGen(d,x1,0,z1,x2,0,z2,"minecraft:stone_bricks");let n=0;
  for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){const edge=x===x1||x===x2||z===z1||z===z2;
    for(let y=1;y<=h;y++){const door=z===z2&&x>=cx-1&&x<=cx&&y<=2;
      const win=edge&&y===3&&((z===z2&&(x===cx-3||x===cx+3))||((x===x1||x===x2)&&(z===cz-2||z===cz+2)));
      townSetBlock(d,x,y,z,door?"minecraft:air":win?"minecraft:glass_pane":edge?wall:"minecraft:air");if(++n%180===0)yield;}
  }
  for(const x of [x1,x2]){yield* townFillGen(d,x,1,z1,x,h,z1,"minecraft:dark_oak_log");yield* townFillGen(d,x,1,z2,x,h,z2,"minecraft:dark_oak_log");}
  yield* townFillGen(d,x1,h,z1,x2,h,z1,"minecraft:dark_oak_log");yield* townFillGen(d,x1,h,z2,x2,h,z2,"minecraft:dark_oak_log");
  yield* townFillGen(d,x1-1,h+1,z1-1,x2+1,h+1,z2+1,roof);
  yield* buildTownRoofGen(d,x1,z1,x2,z2,h+2,stair,roof);
  townSetBlock(d,cx,2,cz,"minecraft:lantern");townSetBlock(d,cx-2,1,cz-2,"minecraft:barrel");townSetBlock(d,cx+2,1,cz-2,"minecraft:barrel");
}
function* buildTownBenchGen(d,x,z){
  for(let i=0;i<2;i++){townSetBlock(d,x+i,0,z,"minecraft:stone_brick_wall");townSetBlock(d,x+i,1,z,"minecraft:oak_slab");townSetBlock(d,x+i,1,z+1,"minecraft:dark_oak_trapdoor");}yield;
}
function* buildTownLampGen(d,x,z){yield* townFillGen(d,x,0,z,x,3,z,"minecraft:stone_brick_wall");townSetBlock(d,x,4,z,"minecraft:lantern");townSetBlock(d,x-1,3,z,"minecraft:dark_oak_fence");townSetBlock(d,x+1,3,z,"minecraft:dark_oak_fence");yield;}
function* buildTownTreeGen(d,x,z){
  yield* townFillGen(d,x,0,z,x,5,z,"minecraft:spruce_log");
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let y=3;y<=7;y++)
    if(Math.abs(dx)+Math.abs(dz)+Math.abs(y-5)<=5)townSetBlock(d,x+dx,y,z+dz,"minecraft:oak_leaves");
  townSetBlock(d,x,8,z,"minecraft:oak_leaves");yield;
}
function* buildTownClockTowerGen(d){
  const x1=9,x2=16,z1=-8,z2=0;
  yield* townFillGen(d,7,0,-10,18,31,2,"minecraft:air");yield* townFillGen(d,8,0,-9,17,0,1,"minecraft:polished_andesite");
  for(let y=1;y<=14;y++){for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){
    const corner=(x===x1||x===x2)&&(z===z1||z===z2),edge=x===x1||x===x2||z===z1||z===z2;
    townSetBlock(d,x,y,z,corner?"minecraft:stone_bricks":edge?"minecraft:polished_deepslate":"minecraft:air");}
    if(y%3===0)yield;}
  for(const fz of [z1-1,z2+1]){for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++)
    townSetBlock(d,12+dx,10+dy,fz,Math.max(Math.abs(dx),Math.abs(dy))===3?"minecraft:polished_blackstone":"minecraft:calcite");
    const face=fz<0?fz-1:fz+1;
    for(const [dx,dy] of [[0,3],[3,0],[0,-3],[-3,0],[0,2],[2,0],[0,-2],[-2,0]])townSetBlock(d,12+dx,10+dy,face,"minecraft:gold_block");
    townSetBlock(d,12,10,face,"minecraft:gold_block");townSetBlock(d,12,11,face,"minecraft:iron_bars");townSetBlock(d,12,12,face,"minecraft:iron_bars");townSetBlock(d,13,10,face,"minecraft:iron_bars");
  }
  for(let y=15;y<=21;y++){for(const x of [x1,x2])for(const z of [z1,z2])townSetBlock(d,x,y,z,"minecraft:dark_oak_log");
    if(y%2===0)for(let x=x1+1;x<x2;x++){townSetBlock(d,x,y,z1,"minecraft:dark_oak_fence");townSetBlock(d,x,y,z2,"minecraft:dark_oak_fence");}if(y%2===0)yield;}
  townSetBlock(d,12,22,-4,"minecraft:chain");townSetBlock(d,12,21,-4,"minecraft:chain");
  for(const [dx,dy,id] of [[0,20,"minecraft:gold_block"],[-1,19,"minecraft:cut_copper"],[0,19,"minecraft:gold_block"],[1,19,"minecraft:cut_copper"],[-2,18,"minecraft:cut_copper"],[-1,18,"minecraft:gold_block"],[0,18,"minecraft:gold_block"],[1,18,"minecraft:gold_block"],[2,18,"minecraft:cut_copper"],[-2,17,"minecraft:cut_copper"],[-1,17,"minecraft:cut_copper"],[0,17,"minecraft:gold_block"],[1,17,"minecraft:cut_copper"],[2,17,"minecraft:cut_copper"],[0,16,"minecraft:polished_blackstone"]])townSetBlock(d,12+dx,dy,-4,id);
  townSetBlock(d,12,17,-3,"minecraft:bell");yield* townFillGen(d,8,22,-9,17,22,1,"minecraft:dark_oak_planks");
  for(let k=0;k<5;k++){for(let x=8+k;x<=17-k;x++)for(let z=-9+k;z<=1-k;z++)
    if(x===8+k||x===17-k||z===-9+k||z===1-k)townSetStair(d,x,23+k,z,"minecraft:dark_oak_stairs",x===8+k?"east":x===17-k?"west":z===-9+k?"south":"north");yield;}
  townSetBlock(d,12,28,-4,"minecraft:lightning_rod");townSetBlock(d,12,27,-4,"minecraft:oxidized_copper");townSetBlock(d,12,26,-4,"minecraft:oxidized_copper");
}
function* buildTownFountainGen(d){
  // 넓은 하부 수반과 높은 중앙 기둥, 사방의 계단식 물길.
  yield* townFillGen(d,-8,0,-8,8,12,8,"minecraft:air");
  yield* townFillGen(d,-8,0,-8,8,0,8,"minecraft:polished_andesite");
  for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){
    if(Math.max(Math.abs(x),Math.abs(z))===7)townSetBlock(d,x,1,z,"minecraft:stone_bricks");
    if(Math.max(Math.abs(x),Math.abs(z))===6)townSetBlock(d,x,1,z,"minecraft:water");
  }
  // 중앙 기둥은 물기둥으로 뚫지 않는다. 물은 꼭대기에서 사방 수로로 빠진다.
  yield* townFillGen(d,-1,2,-1,1,8,1,"minecraft:polished_andesite");
  townSetBlock(d,0,9,0,"minecraft:water");
  for(const side of ["north","south","east","west"]){
    for(let step=1;step<=6;step++){
      const y=10-step;
      const x=side==="east"?step:side==="west"?-step:0;
      const z=side==="south"?step:side==="north"?-step:0;
      townSetBlock(d,x,y,z,"minecraft:water");
      townSetStair(d,x,y-1,z,"minecraft:stone_brick_stairs",side);
      // 물이 각 단에서 한 칸씩 옆으로 퍼지도록 얕은 측면 턱을 둔다.
      const sx=side==="east"?x:side==="west"?x: x+(side==="north"?1:-1);
      const sz=side==="north"||side==="south"?z:z+(side==="east"?1:-1);
      townSetBlock(d,sx,y-1,sz,"minecraft:stone_bricks");
    }
    yield;
  }
  // 하부 수반으로 떨어지는 마지막 물길을 연결한다.
  for(const p of [[6,4,0],[-6,4,0],[0,4,6],[0,4,-6]])townSetBlock(d,p[0],p[1],p[2],"minecraft:water");
}
function* generateTownWorld(d,ids){
  TOWN_BASE_Y=0;
  try{
    console.warn("[Town] v8 마을 재건 시작");
    for(const a of [[0,16,0,88,5],[0,-16,0,-88,5],[16,0,88,0,5],[-16,0,-88,0,5],[-88,-24,88,-24,3],[-88,24,88,24,3]])
      yield* buildTownRoadGen(d,...a);
    yield* buildTownFountainGen(d);yield* buildTownClockTowerGen(d);
    const buildings=[
      [0,-48,19,17,8,"minecraft:bricks","minecraft:dark_oak_planks","minecraft:dark_oak_stairs"],
      [0,48,15,13,6,"minecraft:spruce_planks","minecraft:dark_oak_planks","minecraft:spruce_stairs"],
      [38,-28,13,11,5,"minecraft:stone_bricks","minecraft:oak_planks","minecraft:oak_stairs"],
      [58,-28,13,11,5,"minecraft:oak_planks","minecraft:dark_oak_planks","minecraft:spruce_stairs"],
      [38,28,13,11,5,"minecraft:bricks","minecraft:dark_oak_planks","minecraft:brick_stairs"],
      [58,28,13,11,5,"minecraft:spruce_planks","minecraft:oak_planks","minecraft:dark_oak_stairs"],
      [-58,-35,21,17,7,"minecraft:polished_deepslate","minecraft:deepslate_tiles","minecraft:deepslate_tile_stairs"],
      [64,52,13,11,5,"minecraft:stone_bricks","minecraft:dark_oak_planks","minecraft:stone_brick_stairs"],
      [-68,75,13,11,5,"minecraft:spruce_planks","minecraft:oak_planks","minecraft:spruce_stairs"]];
    for(const b of buildings)yield* buildTownBuildingGen(d,...b);
    for(const [x,y,z,id] of [[-4,1,-48,"minecraft:lectern"],[4,1,-48,"minecraft:bookshelf"],[-3,1,48,"minecraft:red_bed"],[3,1,48,"minecraft:campfire"],[-62,1,-35,"minecraft:anvil"],[-58,1,-35,"minecraft:smithing_table"],[-54,1,-35,"minecraft:blast_furnace"],[58,1,49,"minecraft:anvil"],[62,1,49,"minecraft:grindstone"]])townSetBlock(d,x,y,z,id);
    yield* townFillGen(d,-90,0,35,-45,0,85,"minecraft:dirt");
    for(let x=-88;x<=-47;x++)for(let z=38;z<=82;z++){townSetBlock(d,x,0,z,x%7===0?"minecraft:water":"minecraft:farmland");if((x+z)%180===0)yield;}
    for(const p of [[-82,-48],[-82,48],[82,-48],[82,48],[-48,-82],[48,-82],[-48,82],[48,82]])yield*buildTownTreeGen(d,p[0],p[1]);
    for(const p of [[-12,-12],[-12,12],[12,-12],[12,12],[-24,-20],[24,-20],[-24,20],[24,20]])yield*buildTownBenchGen(d,p[0],p[1]);
    for(const z of [-80,-60,-36,36,60,80]){yield*buildTownLampGen(d,-4,z);yield*buildTownLampGen(d,4,z);}
    for(const x of [-80,-60,-36,36,60,80]){yield*buildTownLampGen(d,x,-4);yield*buildTownLampGen(d,x,4);}
    for(const [x,z,id] of [[23,38,"minecraft:cornflower"],[27,38,"minecraft:poppy"],[31,38,"minecraft:azure_bluet"],[35,38,"minecraft:dandelion"],[23,44,"minecraft:oxeye_daisy"],[35,44,"minecraft:allium"]]){
      townSetBlock(d,x,0,z,"minecraft:dirt");townSetBlock(d,x,1,z,id);}
    spawnTownNpc(d,"mineral",38,-22,"광물상");spawnTownNpc(d,"seeds",58,-22,"농산물상");
    spawnTownNpc(d,"food",38,34,"음식상");spawnTownNpc(d,"general",58,34,"잡화상");
    spawnTownNpc(d,"inn",0,54,"여관 주인");spawnTownNpc(d,"repair",66,58,"수리 담당");spawnTownNpc(d,"guild",0,-40,"길드 안내원");
    world.setDynamicProperty(TOWN_BASE_Y_KEY,0);world.setDynamicProperty(TOWN_STYLE_VERSION_KEY,8);world.setDynamicProperty(TOWN_GENERATED_KEY,true);
    console.warn("[Town] v8 마을 생성 완료");
  }finally{for(const id of ids)try{world.tickingAreaManager.removeTickingArea(id);}catch(e){console.warn("[TownLoader] "+id+" 반환 실패 "+e);}TOWN_GENERATION_RUNNING=false;}
}
function findTownSurfaceY(d){return townFindGroundY(d,0,0);}
function startTownGeneration(){
  if(TOWN_GENERATION_RUNNING)return;
  if(typeof VOLCANO_REPAIR_COMPLETE!=="undefined"&&!VOLCANO_REPAIR_COMPLETE){
    if(!TOWN_WAITING_FOR_VOLCANO){TOWN_WAITING_FOR_VOLCANO=true;system.runTimeout(()=>{TOWN_WAITING_FOR_VOLCANO=false;startTownGeneration();},100);}return;
  }
  if(world.getDynamicProperty(TOWN_STYLE_VERSION_KEY)>=8&&world.getDynamicProperty(TOWN_GENERATED_KEY)===true)return;
  TOWN_GENERATION_RUNNING=true;const d=world.getDimension("overworld");
  const ids=["rpg_town_nw","rpg_town_ne","rpg_town_sw","rpg_town_se"];
  const areas=[[-112,-1,-112,-1],[0,111,-112,-1],[-112,-1,0,111],[0,111,0,111]];
  (async()=>{const created=[];try{for(let i=0;i<4;i++){const a=areas[i],id=ids[i];
    try{world.tickingAreaManager.removeTickingArea(id);}catch{}
    await world.tickingAreaManager.createTickingArea(id,{dimension:d,from:{x:a[0],y:-64,z:a[2]},to:{x:a[1],y:319,z:a[3]}});created.push(id);}
    console.warn("[TownLoader] 마을 청크 4구역 로딩 완료");system.runJob(generateTownWorld(d,created));
  }catch(e){for(const id of created)try{world.tickingAreaManager.removeTickingArea(id);}catch{}TOWN_GENERATION_RUNNING=false;console.warn("[TownLoader] 로딩 실패 "+e);}})();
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
    if (checks < 1200) system.runTimeout(waitForTown, 20);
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
