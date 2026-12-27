// ========================================
// 중앙 마을 / 화폐 / 상점 / 귀환 / 시설 시스템
// 마을 중심: 오버월드 (0, 0), 기본 구역: 200x200
// ========================================

const TOWN_CENTER = { x: 0, z: 0 };
const TOWN_HALF_SIZE = 100;
let TOWN_BASE_Y = 0;
let TOWN_GENERATION_RUNNING = false;
let TOWN_WAITING_FOR_VOLCANO = false;
let TOWN_GENERATION_RETRY_COUNT = 0;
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
      for (let i = 1; i < existing.length; i++) { try { existing[i].remove(); } catch {} }
      return;
    }
    const npc = dimension.spawnEntity("minecraft:villager_v2", { x: x + 0.5, y, z: z + 0.5 });
    npc.nameTag = "§6[" + name + "]§r";
    npc.addTag(TOWN_NPC_TAG);
    npc.addTag("town_npc_" + shopId);
    npc.addTag("rpg_town_protected");
    npc.triggerEvent("minecraft:become_farmer");
  } catch (error) { console.warn("[Town] NPC 생성/이동 실패(" + shopId + "): " + error); }
}
function townSetStair(d,x,y,z,id,facing,upsideDown=false){
  try{
    const dir=facing==="east"?0:facing==="west"?1:facing==="south"?2:3;
    d.getBlock({x,y,z}).setPermutation(BlockPermutation.resolve(id,{"weirdo_direction":dir,"upside_down_bit":upsideDown}));
    return true;
  }catch(e){console.warn("[TownBuild] 계단 방향 설정 실패 "+e);return townSetBlock(d,x,y,z,id);}
}
function* townFillGen(d,x1,y1,z1,x2,y2,z2,id){
  let n=0;
  for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)
    for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)
      for(let z=Math.min(z1,z2);z<=Math.max(z1,z2);z++){
        townSetBlock(d,x,y,z,id);
        if(++n%180===0)yield;
      }
}
function townFindGroundY(d,x,z){
  for(let y=80;y>=-63;y--){
    try{
      const b=d.getBlock({x,y,z});if(!b)continue;
      if(["minecraft:air","minecraft:cave_air","minecraft:void_air","minecraft:water","minecraft:lava",
        "minecraft:oak_leaves","minecraft:birch_leaves","minecraft:spruce_leaves"].includes(b.typeId))continue;
      return y;
    }catch{}
  }
  return 0;
}
function* buildTownRoadGen(d,x1,z1,x2,z2,width=5){
  const h=Math.floor(width/2),minX=x1===x2?x1-h:Math.min(x1,x2),maxX=x1===x2?x1+h:Math.max(x1,x2);
  const minZ=z1===z2?z1-h:Math.min(z1,z2),maxZ=z1===z2?z1+h:Math.max(z1,z2);
  let n=0;
  // All town structures are built at TOWN_BASE_Y; do not pave at natural terrain height.
  const y=TOWN_BASE_Y;
  for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
    if(!townSetBlock(d,x,y,z,"minecraft:grass_path"))townSetBlock(d,x,y,z,"minecraft:coarse_dirt");
    townSetBlock(d,x,y+1,z,"minecraft:air");townSetBlock(d,x,y+2,z,"minecraft:air");
    if(++n%80===0)yield;
  }
}
function* buildTownGableRoofGen(d,x1,z1,x2,z2,roofY,stair,under,pitch=1){
  // The gable walls stay behind the roof; a two-block eave projects past both gable faces.
  // Each roof course uses a correctly oriented stair, rising continuously toward the ridge.
  const center=Math.floor((x1+x2)/2);
  const roofZ1=z1-2,roofZ2=z2+2;
  const riseAt=x=>Math.floor(Math.min(x-x1,x2-x)/Math.max(1,pitch));
  for(let x=x1;x<=x2;x++){
    const rise=riseAt(x),y=roofY+rise;
    for(let z=roofZ1;z<=roofZ2;z++){
      for(let fy=roofY;fy<y;fy++)townSetBlock(d,x,fy,z,under);
      if(x===center)townSetBlock(d,x,y,z,under);
      else townSetStair(d,x,y,z,stair,x<center?"east":"west");
    }
    if((x-x1)%3===0)yield;
  }
  // Raised underside eaves extend one more block beyond each sloping roof edge.
  for(let z=roofZ1;z<=roofZ2;z++){
    townSetStair(d,x1-1,roofY,z,stair,"east",true);
    townSetStair(d,x2+1,roofY,z,stair,"west",true);
    townSetBlock(d,center,roofY+riseAt(center),z,under);
  }
}
function* clearLegacyTownBuildingsGen(d){
  // Remove the previous five town buildings and their old footprints before placing replacements.
  const boxes=[
    [-22,1,-78,22,78,-44],       // previous belfry
    [28,1,-54,77,42,-18],       // previous great hall
    [-86,1,-53,-39,35,-19],     // previous manor
    [38,1,4,72,51,35],          // previous noble house
    [27,1,33,83,35,67],         // previous tithe barn
    [-23,1,-20,23,34,20],       // previous central fountain/square
    [40,1,2,66,30,25],         // new bakery footprint and old residual blocks
    [-8,1,42,8,32,54],
    [30,1,-35,46,24,-21],
    [50,1,-35,66,24,-21],
    [30,1,20,46,24,36],
    [50,1,20,66,24,36],
    [-70,1,-45,-46,25,-25],
    [56,1,42,72,25,62],
    [-76,1,66,-60,25,84],
    [6,1,-11,19,34,3]
  ];
  for(const b of boxes)yield* townFillGen(d,b[0],b[1],b[2],b[3],b[4],b[5],"minecraft:air");
}
function* buildTownGableEndGen(d,centerX,z,baseY,halfWidth,material,pitch=1){
  for(let rise=0;rise<=Math.floor(halfWidth/pitch);rise++){
    const span=halfWidth-rise*pitch;
    for(let x=centerX-span;x<=centerX+span;x++)
      townSetBlock(d,x,baseY+rise,z,material);
    if(rise%4===0)yield;
  }
}
function* buildMarketHouseGen(d,cx,cz,upper,roofStair,roofBlock){
  const x1=cx-4,x2=cx+4,z1=cz-4,z2=cz+4;
  yield* townFillGen(d,x1,0,z1,x2,0,z2,"minecraft:stone_bricks");
  for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){
    const edge=x===x1||x===x2||z===z1||z===z2;
    if(edge)for(let y=1;y<=5;y++)townSetBlock(d,x,y,z,"minecraft:stone_bricks");
    if(edge)for(let y=6;y<=9;y++){
      const frame=y===6||y===9||x===x1||x===x2||
        ((z===z1||z===z2)&&(x-x1)%3===0);
      townSetBlock(d,x,y,z,frame?"minecraft:dark_oak_log":upper);
    }
  }
  for(const x of [cx-3,cx,cx+3]){
    townSetBlock(d,x,6,z1,"minecraft:dark_oak_log");
    townSetBlock(d,x,9,z1,"minecraft:dark_oak_log");
    for(let y=7;y<=8;y++)townSetBlock(d,x,y,z1,"minecraft:dark_oak_log");
    for(let y=7;y<=8;y++)townSetBlock(d,x,y,z1,"minecraft:glass_pane");
  }
  for(const z of [cz-3,cz+3])for(const y of [6,9])townSetBlock(d,cx,y,z,"minecraft:dark_oak_log");
  for(let y=1;y<=3;y++)townSetBlock(d,cx,y,z2,"minecraft:air");
  townSetBlock(d,cx,4,z2,"minecraft:dark_oak_fence");
  yield* buildTownGableRoofGen(d,x1+1,z1+1,x2-1,z2-1,10,roofStair,roofBlock);
  yield* buildTownGableEndGen(d,cx,z1,10,3,upper);
  yield* buildTownGableEndGen(d,cx,z2,10,3,upper);
  for(const x of [x1,x2])for(const z of [z1,z2])
    for(let y=1;y<=9;y++)townSetBlock(d,x,y,z,"minecraft:dark_oak_log");
}
function* buildMarketStallGen(d,cx,cz,colorA,colorB){
  for(const dx of [-2,2])for(const dz of [-1,1]){
    for(let y=1;y<=4;y++)townSetBlock(d,cx+dx,y,cz+dz,"minecraft:dark_oak_fence");
  }
  // Counter stays on the front edge so a vendor can stand safely in the centre.
  for(let dx=-2;dx<=2;dx++)townSetBlock(d,cx+dx,2,cz+1,"minecraft:spruce_planks");
  for(let dx=-2;dx<=2;dx++)for(let dz=-1;dz<=1;dz++)
    townSetBlock(d,cx+dx,5,cz+dz,(dx+2)%2===0?colorA:colorB);
  for(const dx of [-2,2])townSetBlock(d,cx+dx,3,cz+1,"minecraft:barrel");
  townSetBlock(d,cx,4,cz,"minecraft:lantern");
  yield;
}
function* buildTownMarketSquareGen(d){
  // Market Square: four coloured timber houses, six striped stalls and the enlarged round fountain.
  yield* buildTownFountainGen(d);
  yield* buildMarketHouseGen(d,-32,-14,"minecraft:white_terracotta","minecraft:brick_stairs","minecraft:bricks");
  yield* buildMarketHouseGen(d,32,-14,"minecraft:yellow_terracotta","minecraft:brick_stairs","minecraft:bricks");
  yield* buildMarketHouseGen(d,-32,14,"minecraft:light_blue_terracotta","minecraft:brick_stairs","minecraft:bricks");
  yield* buildMarketHouseGen(d,32,14,"minecraft:pink_terracotta","minecraft:brick_stairs","minecraft:bricks");
  for(const p of [[-7,-16],[7,-16],[-7,16],[7,16],[-19,0],[19,0]])
    yield* buildMarketStallGen(d,p[0],p[1],"minecraft:red_wool","minecraft:white_wool");
}
function* buildTownGuildhallGen(d){
  // Guildhall: open stone market arcade, jettied timber hall, copper roof and clock turret.
  const cx=45,cz=-43,x1=cx-14,x2=cx+14,z1=cz-7,z2=cz+7;
  yield* townFillGen(d,x1,0,z1,x2,0,z2,"minecraft:stone_bricks");
  for(const x of [cx-12,cx-6,cx,cx+6,cx+12]){
    for(const z of [z1+1,z2-1])for(let y=1;y<=7;y++)
      townSetBlock(d,x,y,z,y===1||y===7?"minecraft:polished_andesite":"minecraft:stone_brick_wall");
  }
  for(const z of [z1+1,z2-1])for(let x=x1+1;x<=x2-1;x++)
    if((x-cx)%3===0)townSetBlock(d,x,7,z,"minecraft:stone_bricks");
  // Upper floor projects over the arcade on corbels.
  yield* townFillGen(d,x1-1,8,z1-1,x2+1,8,z2+1,"minecraft:dark_oak_planks");
  for(let x=x1-1;x<=x2+1;x++)for(let z=z1-1;z<=z2+1;z++){
    const edge=x===x1-1||x===x2+1||z===z1-1||z===z2+1;
    if(edge)for(let y=9;y<=15;y++)
      townSetBlock(d,x,y,z,(y===9||y===15||x===x1-1||x===x2+1)?"minecraft:dark_oak_log":"minecraft:smooth_sandstone");
  }
  for(const x of [cx-10,cx-5,cx,cx+5,cx+10]){
    for(let y=10;y<=13;y++)townSetBlock(d,x,y,z2+1,"minecraft:glass_pane");
    townSetBlock(d,x,14,z2+1,"minecraft:dark_oak_slab");
  }
  for(const x of [x1-1,x2+1])for(const z of [z1-1,z2+1])
    for(let y=9;y<=15;y++)townSetBlock(d,x,y,z,"minecraft:dark_oak_log");
  yield* buildTownGableRoofGen(d,cx-12,z1,cx+12,z2,16,"minecraft:oxidized_cut_copper_stairs","minecraft:oxidized_cut_copper");
  yield* buildTownGableEndGen(d,cx,z1,16,12,"minecraft:smooth_sandstone");
  yield* buildTownGableEndGen(d,cx,z2,16,12,"minecraft:smooth_sandstone");
  // Four-sided clock turret, fully capped copper spire and gilded finial.
  for(let y=29;y<=36;y++)for(let x=cx-2;x<=cx+2;x++)for(let z=cz-2;z<=cz+2;z++){
    const edge=x===cx-2||x===cx+2||z===cz-2||z===cz+2;
    townSetBlock(d,x,y,z,edge?"minecraft:oxidized_cut_copper":"minecraft:air");
  }
  for(const side of ["north","south","east","west"]){
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
      if(Math.sqrt(a*a+b*b)>2)continue;
      const x=side==="north"||side==="south"?cx+a:(side==="west"?cx-3:cx+3);
      const z=side==="north"?cz-3:side==="south"?cz+3:cz+a;
      townSetBlock(d,x,34+b,z,Math.sqrt(a*a+b*b)>=1.6?"minecraft:gold_block":"minecraft:light_blue_stained_glass");
    }
    if(side==="north"||side==="south"){
      const z=side==="north"?cz-4:cz+4;
      townSetBlock(d,cx,34,z,"minecraft:polished_blackstone_bricks");
      townSetBlock(d,cx+1,35,z,"minecraft:gold_block");
    }else{
      const x=side==="west"?cx-4:cx+4;
      townSetBlock(d,x,34,cz,"minecraft:polished_blackstone_bricks");
      townSetBlock(d,x,35,cz+1,"minecraft:gold_block");
    }
  }
  for(let y=37;y<=40;y++){
    const r=40-y;
    for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)
      townSetBlock(d,cx+dx,y,cz+dz,"minecraft:oxidized_cut_copper");
  }
  townSetBlock(d,cx,41,cz,"minecraft:gold_block");
  townSetBlock(d,cx,42,cz,"minecraft:lightning_rod");
  for(const x of [x1+2,x2-2])for(const z of [z1+2,z2-2])
    townSetBlock(d,x,8,z,"minecraft:lantern");
}
function* buildTownTavernGen(d){
  // Corner Tavern: rubble-stone ground floor, two jettied timber storeys, complete cross-gabled roofs.
  const x1=-82,x2=-52,z1=-49,z2=-30;
  yield* townFillGen(d,x1,0,z1,x2,0,z2,"minecraft:cobblestone");
  for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){
    const edge=x===x1||x===x2||z===z1||z===z2;
    if(edge)for(let y=1;y<=8;y++){
      const trim=(x===x1||x===x2)&&(z===z1||z===z2);
      townSetBlock(d,x,y,z,trim?"minecraft:polished_andesite":"minecraft:cobblestone");
    }
  }
  for(let y=1;y<=5;y++)for(let x=-70;x<=-64;x++)townSetBlock(d,x,y,z2,"minecraft:air");
  for(let y=1;y<=6;y++)for(let x=-71;x<=-63;x++)townSetBlock(d,x,y,z2+1,"minecraft:air");
  // First jetty and upper timber floor.
  yield* townFillGen(d,x1-1,9,z1-1,x2+1,9,z2+1,"minecraft:dark_oak_planks");
  for(let x=x1-1;x<=x2+1;x++)for(let z=z1-1;z<=z2+1;z++){
    const edge=x===x1-1||x===x2+1||z===z1-1||z===z2+1;
    if(edge)for(let y=10;y<=16;y++){
      const timber=y===10||y===16||x===x1-1||x===x2+1||
        ((z===z1-1||z===z2+1)&&(x-(x1-1))%4===0);
      townSetBlock(d,x,y,z,timber?"minecraft:dark_oak_log":"minecraft:calcite");
    }
  }
  for(const x of [-77,-72,-67,-62,-57])for(let y=11;y<=14;y++)
    townSetBlock(d,x,y,z2+1,"minecraft:glass_pane");
  // Second jetty and upper gable storey.
  yield* townFillGen(d,x1,17,z1,x2,17,z2,"minecraft:dark_oak_planks");
  for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){
    const edge=x===x1||x===x2||z===z1||z===z2;
    if(edge)for(let y=18;y<=22;y++)
      townSetBlock(d,x,y,z,(y===18||y===22||x===x1||x===x2)?"minecraft:dark_oak_log":"minecraft:white_terracotta");
  }
  for(const x of [-76,-68,-60,-54])for(let y=19;y<=21;y++)
    townSetBlock(d,x,y,z2,"minecraft:glass_pane");
  // Main roof: full red-tile slopes, sealed ridge and closed gable ends.
  yield* buildTownGableRoofGen(d,-79,z1+1,-55,z2-1,18,"minecraft:brick_stairs","minecraft:bricks");
  yield* buildTownGableEndGen(d,-67,z1,18,12,"minecraft:white_terracotta");
  yield* buildTownGableEndGen(d,-67,z2,18,12,"minecraft:white_terracotta");
  // Corner turret, slate cone and two chimney stacks.
  for(let y=1;y<=22;y++)for(const [dx,dz] of [[0,-3],[2,-2],[3,0],[2,2],[0,3],[-2,2],[-3,0],[-2,-2]])
    townSetBlock(d,-55+dx,y,-46+dz,"minecraft:polished_andesite");
  for(let y=23;y<=27;y++){
    const r=28-y;
    for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)
      townSetBlock(d,-55+dx,y,-46+dz,"minecraft:deepslate_tiles");
  }
  townSetBlock(d,-55,28,-46,"minecraft:lightning_rod");
  for(const [cx,cz] of [[-76,-33],[-59,-33]]){
    for(let y=20;y<=27;y++)townSetBlock(d,cx,y,cz,"minecraft:bricks");
    townSetBlock(d,cx,28,cz,"minecraft:campfire");
  }
}
function* buildTownBakeryGen(d){
  // Bakery: stone shop, projecting cake window, white timber upper floor, complete red roof and oven tower.
  const x1=43,x2=63,z1=3,z2=21,cx=53;
  yield* townFillGen(d,x1,0,z1,x2,0,z2,"minecraft:stone_bricks");
  for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){
    const edge=x===x1||x===x2||z===z1||z===z2;
    if(edge)for(let y=1;y<=7;y++)
      townSetBlock(d,x,y,z,(y===1||y===7)?"minecraft:polished_andesite":"minecraft:stone_bricks");
  }
  // Front entrance and projecting display bay.
  for(let y=1;y<=5;y++)townSetBlock(d,cx,y,z1,"minecraft:air");
  for(let x=47;x<=51;x++)for(let y=3;y<=6;y++)townSetBlock(d,x,y,z1-1,"minecraft:glass_pane");
  for(let x=46;x<=52;x++)townSetBlock(d,x,2,z1-1,"minecraft:polished_andesite");
  for(let x=46;x<=52;x++)townSetBlock(d,x,7,z1-1,"minecraft:stone_brick_stairs");
  // Jettied upper storey.
  yield* townFillGen(d,x1-1,8,z1-1,x2+1,8,z2+1,"minecraft:dark_oak_planks");
  for(let x=x1-1;x<=x2+1;x++)for(let z=z1-1;z<=z2+1;z++){
    const edge=x===x1-1||x===x2+1||z===z1-1||z===z2+1;
    if(edge)for(let y=9;y<=14;y++){
      const frame=y===9||y===14||x===x1-1||x===x2+1||
        ((z===z1-1||z===z2+1)&&(x-(x1-1))%4===0);
      townSetBlock(d,x,y,z,frame?"minecraft:spruce_log":"minecraft:calcite");
    }
  }
  for(const x of [47,52,57,61])for(let y=10;y<=12;y++)
    townSetBlock(d,x,y,z1-1,"minecraft:glass_pane");
  for(const x of [x1-1,x2+1])for(const z of [z1-1,z2+1])
    for(let y=9;y<=14;y++)townSetBlock(d,x,y,z,"minecraft:dark_oak_log");
  // Roof courses and closed gables.
  yield* buildTownGableRoofGen(d,45,z1+1,61,z2-1,14,"minecraft:mangrove_stairs","minecraft:mangrove_planks");
  yield* buildTownGableEndGen(d,cx,z1,14,8,"minecraft:white_terracotta");
  yield* buildTownGableEndGen(d,cx,z2,14,8,"minecraft:white_terracotta");
  // Brick oven tower behind the shop, with a glowing mouth and a complete cap.
  for(let x=58;x<=63;x++)for(let z=22;z<=28;z++){
    const edge=x===58||x===63||z===22||z===28;
    if(edge)for(let y=1;y<=20;y++)townSetBlock(d,x,y,z,"minecraft:bricks");
  }
  for(let y=2;y<=5;y++)for(let x=59;x<=62;x++)
    townSetBlock(d,x,y,22,"minecraft:air");
  townSetBlock(d,60,2,22,"minecraft:magma");
  for(let y=21;y<=23;y++)townSetBlock(d,61,y,25,"minecraft:bricks");
  townSetBlock(d,61,24,25,"minecraft:campfire");
  for(const x of [47,52,57]){
    townSetBlock(d,x,0,z1-2,"minecraft:dirt");
    townSetBlock(d,x,1,z1-2,"minecraft:poppy");
  }
}
function* buildTownBlacksmithGen(d){
  // Blacksmith Forge: open tuff-and-spruce forge bay, tiled lean-to, brick hearth and jettied smith's house.
  const x1=31,x2=61,z1=38,z2=55;
  yield* townFillGen(d,x1,0,z1,x2,0,z2,"minecraft:tuff_bricks");
  // Open forge bay on the west half: braced posts, hearth and lean-to roof.
  for(const x of [32,38,44])for(const z of [z1+1,z2-1])
    for(let y=1;y<=12;y++)townSetBlock(d,x,y,z,"minecraft:spruce_log");
  for(const x of [32,38,44])for(const z of [z1+1,z2-1]){
    for(let k=1;k<=4;k++){
      townSetBlock(d,x+k,13,z,"minecraft:spruce_log");
    }
  }
  for(let x=32;x<=44;x++)for(let z=z1+1;z<=z2-1;z++)
    if(x===32||x===44||z===z1+1||z===z2-1)
      townSetBlock(d,x,1,z,"minecraft:tuff_bricks");
  // Lean-to tiled roof fully covers the open bay.
  for(let x=32;x<=44;x++)for(let z=z1;z<=z2;z++){
    const y=15-Math.floor((x-32)/3);
    townSetBlock(d,x,y,z,"minecraft:polished_granite");
    if(x%2===0)townSetStair(d,x,y,z,"minecraft:granite_stairs",x<38?"east":"west");
  }
  // Hearth and tall two-stage chimney.
  for(let x=37;x<=42;x++)for(let z=43;z<=49;z++){
    const edge=x===37||x===42||z===43||z===49;
    if(edge)for(let y=1;y<=12;y++)townSetBlock(d,x,y,z,"minecraft:bricks");
  }
  for(let y=2;y<=5;y++)townSetBlock(d,39,y,43,"minecraft:air");
  townSetBlock(d,39,2,43,"minecraft:magma");
  for(let y=13;y<=25;y++)townSetBlock(d,40,y,46,"minecraft:bricks");
  for(let y=26;y<=29;y++)townSetBlock(d,40,y,46,"minecraft:deepslate_bricks");
  townSetBlock(d,40,30,46,"minecraft:campfire");
  // Smith's house on the east half.
  for(let x=46;x<=60;x++)for(let z=z1+1;z<=z2-1;z++){
    const edge=x===46||x===60||z===z1+1||z===z2-1;
    if(edge)for(let y=1;y<=8;y++)
      townSetBlock(d,x,y,z,(y===1||y===8)?"minecraft:chiseled_tuff_bricks":"minecraft:tuff_bricks");
  }
  for(let y=1;y<=5;y++)townSetBlock(d,53,y,z2-1,"minecraft:air");
  for(let y=1;y<=5;y++)townSetBlock(d,60,y,52,"minecraft:air");
  yield* townFillGen(d,45,9,z1,61,9,z2,"minecraft:spruce_planks");
  for(let x=45;x<=61;x++)for(let z=z1;z<=z2;z++){
    const edge=x===45||x===61||z===z1||z===z2;
    if(edge)for(let y=10;y<=15;y++)
      townSetBlock(d,x,y,z,(y===10||y===15||x===45||x===61)?"minecraft:stripped_spruce_log":"minecraft:white_terracotta");
  }
  for(const x of [48,53,58])for(let y=11;y<=13;y++)
    townSetBlock(d,x,y,z2,"minecraft:glass_pane");
  yield* buildTownGableRoofGen(d,47,z1+1,59,z2-1,16,"minecraft:stone_brick_stairs","minecraft:stone_bricks");
  yield* buildTownGableEndGen(d,53,z1+1,16,6,"minecraft:white_terracotta");
  yield* buildTownGableEndGen(d,53,z2-1,16,6,"minecraft:white_terracotta");
  for(const x of [48,58])for(let y=22;y<=28;y++)townSetBlock(d,x,y,40,"minecraft:bricks");
  townSetBlock(d,48,29,40,"minecraft:campfire");
  townSetBlock(d,50,2,53,"minecraft:anvil");
}
function* buildTownInteriorsGen(d){
  for(const [cx,cz] of [[-32,-14],[32,-14],[-32,14],[32,14]]){
    townSetBlock(d,cx-2,1,cz-2,"minecraft:barrel");townSetBlock(d,cx+2,1,cz-2,"minecraft:bookshelf");
    townSetBlock(d,cx,1,cz-1,"minecraft:oak_slab");townSetBlock(d,cx,8,cz,"minecraft:lantern");
  }
  // Guildhall upper council chamber.
  for(let x=39;x<=51;x++)townSetBlock(d,x,9,-43,"minecraft:dark_oak_slab");
  for(const x of [41,45,49]){townSetStair(d,x,9,-45,"minecraft:dark_oak_stairs","south");townSetStair(d,x,9,-41,"minecraft:dark_oak_stairs","north");}
  townSetBlock(d,34,9,-47,"minecraft:bookshelf");townSetBlock(d,35,9,-47,"minecraft:bookshelf");
  townSetBlock(d,55,9,-47,"minecraft:lectern");townSetBlock(d,56,9,-47,"minecraft:barrel");
  for(const [x,z] of [[35,-39],[55,-39],[35,-47],[55,-47]])townSetBlock(d,x,14,z,"minecraft:lantern");

  // Tavern bar, hearth and dining area.
  for(let x=-59;x<=-54;x++)townSetBlock(d,x,1,-45,"minecraft:spruce_slab");
  townSetBlock(d,-59,1,-44,"minecraft:barrel");townSetBlock(d,-54,1,-44,"minecraft:barrel");
  townSetBlock(d,-56,1,-46,"minecraft:smoker");townSetBlock(d,-56,3,-45,"minecraft:lantern");
  for(const [x,z] of [[-75,-41],[-66,-41],[-74,-35]]){
    townSetBlock(d,x,1,z,"minecraft:dark_oak_slab");
    townSetStair(d,x-1,1,z,"minecraft:dark_oak_stairs","east");townSetStair(d,x+1,1,z,"minecraft:dark_oak_stairs","west");
    townSetBlock(d,x,4,z,"minecraft:lantern");
  }
  for(let y=1;y<=3;y++)townSetBlock(d,-79,y,-46,"minecraft:bricks");townSetBlock(d,-78,2,-46,"minecraft:campfire");
  townSetBlock(d,-75,10,-42,"minecraft:barrel");townSetBlock(d,-74,10,-42,"minecraft:bookshelf");
  townSetBlock(d,-61,10,-42,"minecraft:barrel");townSetBlock(d,-60,10,-42,"minecraft:bookshelf");
  townSetBlock(d,-75,21,-42,"minecraft:lantern");townSetBlock(d,-61,21,-42,"minecraft:lantern");

  // Bakery counter, ovens, storage and upstairs table.
  for(let x=46;x<=51;x++)townSetBlock(d,x,1,5,"minecraft:spruce_slab");
  townSetBlock(d,45,1,6,"minecraft:barrel");townSetBlock(d,52,1,6,"minecraft:barrel");
  townSetBlock(d,59,1,6,"minecraft:smoker");townSetBlock(d,60,1,6,"minecraft:crafting_table");
  townSetBlock(d,58,1,6,"minecraft:composter");
  for(let x=47;x<=51;x++)townSetBlock(d,x,2,7,"minecraft:oak_slab");
  townSetBlock(d,48,6,12,"minecraft:lantern");
  for(let x=48;x<=54;x++)townSetBlock(d,x,9,12,"minecraft:oak_slab");
  for(const x of [49,52])townSetStair(d,x,9,11,"minecraft:oak_stairs","south");
  townSetBlock(d,57,9,18,"minecraft:barrel");townSetBlock(d,58,9,18,"minecraft:bookshelf");
  townSetBlock(d,48,13,18,"minecraft:lantern");

  // Blacksmith workshop and upper living space.
  townSetBlock(d,34,1,50,"minecraft:anvil");townSetBlock(d,42,1,50,"minecraft:grindstone");
  townSetBlock(d,35,1,42,"minecraft:barrel");townSetBlock(d,42,1,52,"minecraft:blast_furnace");
  townSetBlock(d,49,1,42,"minecraft:anvil");townSetBlock(d,51,1,42,"minecraft:grindstone");
  townSetBlock(d,57,1,42,"minecraft:blast_furnace");townSetBlock(d,59,1,51,"minecraft:barrel");
  townSetBlock(d,56,1,51,"minecraft:chest");townSetBlock(d,54,7,50,"minecraft:lantern");
  for(let x=49;x<=55;x++)townSetBlock(d,x,10,47,"minecraft:spruce_slab");
  townSetBlock(d,48,10,51,"minecraft:bookshelf");townSetBlock(d,58,10,51,"minecraft:barrel");
  townSetBlock(d,54,14,50,"minecraft:lantern");
  yield;
}

function* buildTownDepthDetailsGen(d){
  // Add projecting bays, layered window surrounds and stepped buttresses to break up flat facades.
  for(const [cx,cz] of [[-32,-14],[32,-14],[-32,14],[32,14]]){
    const front=cz-5;
    for(let x=cx-2;x<=cx+2;x++){
      townSetBlock(d,x,6,front,"minecraft:dark_oak_slab");
      townSetBlock(d,x,9,front,"minecraft:dark_oak_slab");
    }
    for(const x of [cx-2,cx+2])for(let y=7;y<=8;y++)
      townSetBlock(d,x,y,front,"minecraft:dark_oak_log");
    for(let x=cx-1;x<=cx+1;x++)for(let y=7;y<=8;y++)
      townSetBlock(d,x,y,front,"minecraft:glass_pane");
    for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
      const bx=cx+sx*5,bz=cz+sz*5;
      for(let y=1;y<=4;y++)townSetBlock(d,bx,y,bz,"minecraft:stone_bricks");
      townSetBlock(d,bx,5,bz,"minecraft:stone_brick_stairs");
    }
  }

  // Guildhall: projecting upper-floor bays and substantial corner buttresses.
  for(const cx of [35,45,55]){
    for(let x=cx-1;x<=cx+1;x++){
      townSetBlock(d,x,9,-34,"minecraft:dark_oak_slab");
      townSetBlock(d,x,14,-34,"minecraft:dark_oak_slab");
    }
    for(let y=10;y<=13;y++)townSetBlock(d,cx,y,-34,"minecraft:glass_pane");
    for(const x of [cx-2,cx+2])for(let y=10;y<=13;y++)
      townSetBlock(d,x,y,-34,"minecraft:dark_oak_trapdoor");
  }
  for(const x of [29,61])for(const z of [-48,-40]){
    for(let y=1;y<=7;y++)townSetBlock(d,x,y,z,"minecraft:polished_andesite");
    townSetBlock(d,x,8,z,"minecraft:stone_brick_stairs");
  }

  // Tavern: deep entrance porch, framed shutters and projecting window sills.
  for(const x of [-77,-72,-62,-57]){
    townSetBlock(d,x,10,-30,"minecraft:dark_oak_slab");
    townSetBlock(d,x,15,-30,"minecraft:dark_oak_slab");
    for(const y of [11,12,13,14])townSetBlock(d,x,y,-30,"minecraft:dark_oak_trapdoor");
  }
  for(const x of [-72,-62])for(let y=1;y<=7;y++)
    townSetBlock(d,x,y,-28,"minecraft:dark_oak_log");
  for(let x=-73;x<=-61;x++)for(let z=-30;z<=-27;z++)
    townSetBlock(d,x,8,z,"minecraft:dark_oak_planks");

  // Bakery: projecting stone window hood and stepped corner supports.
  for(let x=45;x<=53;x++){
    townSetBlock(d,x,8,1,"minecraft:stone_brick_stairs");
    townSetBlock(d,x,2,2,"minecraft:polished_andesite");
  }
  for(const x of [42,64])for(const z of [7,16]){
    for(let y=1;y<=6;y++)townSetBlock(d,x,y,z,"minecraft:stone_bricks");
    townSetBlock(d,x,7,z,"minecraft:stone_brick_stairs");
  }

  // Blacksmith: layered window surrounds and projecting side buttresses.
  for(const x of [48,53,58]){
    townSetBlock(d,x,10,56,"minecraft:spruce_slab");
    townSetBlock(d,x,14,56,"minecraft:spruce_slab");
    for(const y of [11,12,13])townSetBlock(d,x-1,y,56,"minecraft:spruce_trapdoor");
    for(const y of [11,12,13])townSetBlock(d,x+1,y,56,"minecraft:spruce_trapdoor");
  }
  for(const x of [44,62])for(const z of [42,50]){
    for(let y=1;y<=7;y++)townSetBlock(d,x,y,z,"minecraft:tuff_bricks");
    townSetBlock(d,x,8,z,"minecraft:chiseled_tuff_bricks");
  }
  yield;
}

function* buildTownFountainGen(d){
  // Large circular basin with a taller central spout and longer four-sided cascades.
  yield* townFillGen(d,-13,1,-13,13,12,13,"minecraft:air");
  for(let x=-12;x<=12;x++)for(let z=-12;z<=12;z++){
    const r=Math.sqrt(x*x+z*z);
    if(r<=12.5)townSetBlock(d,x,0,z,"minecraft:polished_andesite");
    if(r>=10.5&&r<=11.5){
      townSetBlock(d,x,1,z,"minecraft:stone_bricks");
      townSetBlock(d,x,2,z,"minecraft:stone_bricks");
    }
    if(r<=9.5)townSetBlock(d,x,1,z,"minecraft:water");
  }
  for(let y=2;y<=7;y++)townSetBlock(d,0,y,0,"minecraft:polished_andesite");
  townSetBlock(d,0,8,0,"minecraft:water");
  for(const side of ["north","south","east","west"]){
    for(let step=1;step<=7;step++){
      const y=8-step;
      const x=side==="east"?step:side==="west"?-step:0;
      const z=side==="south"?step:side==="north"?-step:0;
      townSetBlock(d,x,y,z,"minecraft:water");
      townSetStair(d,x,y-1,z,"minecraft:stone_brick_stairs",side);
    }
  }
  yield;
}
function* buildTownBenchGen(d,x,z){
  for(let i=0;i<2;i++){
    townSetBlock(d,x+i,0,z,"minecraft:stone_brick_wall");
    townSetBlock(d,x+i,1,z,"minecraft:oak_slab");
    townSetBlock(d,x+i,1,z+1,"minecraft:dark_oak_trapdoor");
  }
  yield;
}
function* buildTownLampGen(d,x,z){
  yield* townFillGen(d,x,0,z,x,3,z,"minecraft:stone_brick_wall");
  townSetBlock(d,x,4,z,"minecraft:lantern");
  townSetBlock(d,x-1,3,z,"minecraft:dark_oak_fence");
  townSetBlock(d,x+1,3,z,"minecraft:dark_oak_fence");
  yield;
}
function* buildTownTreeGen(d,x,z){
  yield* townFillGen(d,x,0,z,x,5,z,"minecraft:spruce_log");
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let y=3;y<=7;y++)
    if(Math.abs(dx)+Math.abs(dz)+Math.abs(y-5)<=5)townSetBlock(d,x+dx,y,z+dz,"minecraft:oak_leaves");
  townSetBlock(d,x,8,z,"minecraft:oak_leaves");
  yield;
}
function* generateTownWorld(d,ids){
  TOWN_BASE_Y=0;
  try{
    console.warn("[Town] 입체 지붕·실내 인테리어·분수 개선 마을 v20 생성 시작");
    yield* clearLegacyTownBuildingsGen(d);
    yield* buildTownMarketSquareGen(d);
    yield* buildTownGuildhallGen(d);
    yield* buildTownTavernGen(d);
    yield* buildTownBakeryGen(d);
    yield* buildTownBlacksmithGen(d);
    yield* buildTownDepthDetailsGen(d);
    yield* buildTownInteriorsGen(d);
    // Existing mineral and seed merchants keep their market-stall positions.
    yield* buildMarketStallGen(d,39,-31,"minecraft:blue_wool","minecraft:white_wool");
    yield* buildMarketStallGen(d,64,-31,"minecraft:yellow_wool","minecraft:white_wool");
    // Buildings and farm plots are complete; pave roads last so their clearing volumes cannot erase them.
    for(const a of [[0,20,0,88,5],[0,-20,0,-88,5],[24,0,88,0,5],[-24,0,-88,0,5],[-88,-24,88,-24,3],[-88,24,88,24,3]])
      yield* buildTownRoadGen(d,...a);
    // Farm plot remains at its existing protected location.
    yield* townFillGen(d,-90,0,35,-45,0,85,"minecraft:dirt");
    for(let x=-88;x<=-47;x++)for(let z=38;z<=82;z++){
      townSetBlock(d,x,0,z,x%7===0?"minecraft:water":"minecraft:farmland");
      if((x+z)%180===0)yield;
    }
    for(const p of [[-88,-48],[-82,48],[82,-48],[82,48],[-48,-82],[48,-82],[-48,82],[48,82]])
      yield* buildTownTreeGen(d,p[0],p[1]);
    // Roadside trees: placed outside road widths and clear of the existing building footprints.
    for(const p of [[-7,-40],[7,-40],[-7,-20],[7,-20],[-7,20],[7,20],[-7,40],[7,40],[-25,-32],[25,-32],[-25,32],[25,32]])
      yield* buildTownTreeGen(d,p[0],p[1]);
    for(const p of [[-28,-18],[28,-18],[-28,18],[28,18],[-28,-28],[28,-28],[-28,28],[28,28]])
      yield* buildTownBenchGen(d,p[0],p[1]);
    for(const z of [-80,-60,-36,36,60,80]){
      yield* buildTownLampGen(d,-4,z);yield* buildTownLampGen(d,4,z);
    }
    for(const x of [-80,-60,-36,36,72,80]){
      yield* buildTownLampGen(d,x,-4);yield* buildTownLampGen(d,x,4);
    }
    for(const [x,z,id] of [[75,10,"minecraft:cornflower"],[79,10,"minecraft:poppy"],[83,10,"minecraft:azure_bluet"],[87,10,"minecraft:dandelion"],[75,16,"minecraft:oxeye_daisy"],[87,16,"minecraft:allium"]]){
      townSetBlock(d,x,0,z,"minecraft:dirt");townSetBlock(d,x,1,z,id);
    }
    spawnTownNpc(d,"mineral",39,-31,"광물상");
    spawnTownNpc(d,"seeds",64,-31,"농산물상");
    spawnTownNpc(d,"food",47,20,"음식상");
    spawnTownNpc(d,"general",62,20,"잡화상");
    spawnTownNpc(d,"inn",-61,-35,"여관 주인");
    spawnTownNpc(d,"repair",64,52,"수리 담당");
    spawnTownNpc(d,"guild",45,-43,"길드 안내원");
    world.setDynamicProperty(TOWN_BASE_Y_KEY,0);
    TOWN_GENERATION_RETRY_COUNT = 0;
    world.setDynamicProperty(TOWN_STYLE_VERSION_KEY,21);
    world.setDynamicProperty(TOWN_GENERATED_KEY,true);
    console.warn("[Town] 입체 지붕·실내 인테리어 마을 v20 생성 완료");
  }catch(error){
    try{world.setDynamicProperty(TOWN_GENERATED_KEY,false);}catch{}
    console.warn("[Town] 마을 생성 중단: "+error);
    if(TOWN_GENERATION_RETRY_COUNT<3){
      TOWN_GENERATION_RETRY_COUNT++;
      console.warn("[Town] 10초 후 전체 생성 재시도 ("+TOWN_GENERATION_RETRY_COUNT+"/3)");
      system.runTimeout(()=>startTownGeneration(),200);
    }else{
      console.warn("[Town] 자동 재시도 한도 초과. 다음 재접속 시 다시 시도합니다.");
      TOWN_GENERATION_RETRY_COUNT=0;
    }
  }finally{
    for(const id of ids)try{world.tickingAreaManager.removeTickingArea(id);}catch(e){console.warn("[TownLoader] "+id+" 반환 실패 "+e);}
    TOWN_GENERATION_RUNNING=false;
  }
}
function findTownSurfaceY(d){return townFindGroundY(d,0,0);}
function startTownGeneration(){
  if(TOWN_GENERATION_RUNNING)return;
  if(typeof VOLCANO_REPAIR_COMPLETE!=="undefined"&&!VOLCANO_REPAIR_COMPLETE){
    if(!TOWN_WAITING_FOR_VOLCANO){
      TOWN_WAITING_FOR_VOLCANO=true;
      system.runTimeout(()=>{TOWN_WAITING_FOR_VOLCANO=false;startTownGeneration();},100);
    }
    return;
  }
  if(world.getDynamicProperty(TOWN_STYLE_VERSION_KEY)>=21&&world.getDynamicProperty(TOWN_GENERATED_KEY)===true)return;
  TOWN_GENERATION_RUNNING=true;
  const d=world.getDimension("overworld");
  const ids=["rpg_town_nw","rpg_town_ne","rpg_town_sw","rpg_town_se"];
  const areas=[[-112,-1,-112,-1],[0,111,-112,-1],[-112,-1,0,111],[0,111,0,111]];
  (async()=>{
    const created=[];
    try{
      for(let i=0;i<4;i++){
        const a=areas[i],id=ids[i];
        try{world.tickingAreaManager.removeTickingArea(id);}catch{}
        await world.tickingAreaManager.createTickingArea(id,{dimension:d,from:{x:a[0],y:-64,z:a[2]},to:{x:a[1],y:319,z:a[3]}});
        created.push(id);
      }
      console.warn("[TownLoader] 마을 청크 4구역 로딩 완료");
      system.runJob(generateTownWorld(d,created));
    }catch(e){
      for(const id of created)try{world.tickingAreaManager.removeTickingArea(id);}catch{}
      TOWN_GENERATION_RUNNING=false;
      console.warn("[TownLoader] 로딩 실패 "+e);
    }
  })();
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
  const location = event.block.location;
  if (!isTownProtectedLocation(location)) return;

  // Keep the existing farmer-only crop plot usable; all other town placement is blocked.
  if (isTownFarmLocation(location)) {
    if (getJob(event.player) === "farmer") return;
    event.cancel = true;
    system.run(() => notify(event.player, "§c[농부 전용 구역] 이 농장은 농부만 이용할 수 있습니다."));
    return;
  }

  event.cancel = true;
  system.run(() => notify(event.player, "§c[마을 보호 구역] 마을 안에서는 블록을 설치할 수 없습니다."));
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
