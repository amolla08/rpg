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
  { minX: -111, maxX: 110, minZ: -111, maxZ: 110 }
];
const TOWN_NPC_ANCHORS = {
  mineral: { x: -12, z: -10, y: 1 },
  seeds: { x: -3, z: -10, y: 1 },
  food: { x: -53, z: -51, y: 1 },
  general: { x: 54, z: 41, y: 2 },
  inn: { x: -63, z: -34, y: 2 },
  guild: { x: 45, z: -43, y: 8 }
};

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
  return x >= -90 && x <= -45 && z >= 75 && z <= 86;
}
function isTownRepairBlock(block) {
  const p = block.location;
  // This crafting table belongs to the smith's Lv.1 work area, not the Lv.20 repair shop.
  if (block.typeId === "minecraft:crafting_table" &&
      Math.floor(p.x) === 56 && Math.floor(p.y) === TOWN_BASE_Y + 1 &&
      Math.floor(p.z) === 42) return false;
  return Math.floor(p.x) >= 48 && Math.floor(p.x) <= 70 &&
    Math.floor(p.z) >= 38 && Math.floor(p.z) <= 60;
}

function townSetBlock(d,x,y,z,id){
  try{const b=d.getBlock({x,y,z});if(!b)return false;b.setType(id);return true;}
  catch(e){console.warn("[TownBuild] "+x+","+y+","+z+" "+id+" "+e);return false;}
}
function townSetDoor(d,x,y,z,typeId,direction){
  try{
    const lower=BlockPermutation.resolve(typeId,{"minecraft:cardinal_direction":direction,open_bit:false,door_hinge_bit:false,upper_block_bit:false});
    const upper=BlockPermutation.resolve(typeId,{"minecraft:cardinal_direction":direction,open_bit:false,door_hinge_bit:false,upper_block_bit:true});
    d.getBlock({x,y,z}).setPermutation(lower);
    d.getBlock({x,y:y+1,z}).setPermutation(upper);
    return true;
  }catch(error){
    console.warn("[TownBuild] 문 배치 실패 @ "+x+","+y+","+z+": "+error);
    return false;
  }
}
function spawnTownNpc(dimension, shopId, x, z, name) {
  try {
    const anchor = TOWN_NPC_ANCHORS[shopId] || { x, z };
    x = anchor.x;
    z = anchor.z;
    const y = Number.isFinite(anchor.y) ? anchor.y : TOWN_BASE_Y + 1;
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
    // Do not assign villager work AI; the town anchor loop keeps this NPC fixed.
  } catch (error) { console.warn("[Town] NPC 생성/이동 실패(" + shopId + "): " + error); }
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
  // Player feet are at Y=0; place the stone-brick road block at Y=-1.
  const y=TOWN_BASE_Y-1;
  for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
    townSetBlock(d,x,y,z,"minecraft:stone_bricks");
    townSetBlock(d,x,y+1,z,"minecraft:air");townSetBlock(d,x,y+2,z,"minecraft:air");
    if(++n%80===0)yield;
  }
}
function* clearLegacyTownBuildingsGen(d){
  // Remove the previous five town buildings and their old footprints before placing replacements.
  const boxes=[
    [-22,1,-78,22,78,-44],       // previous belfry
    [28,1,-54,77,42,-18],       // previous great hall
    [-86,1,-60,-39,35,-19],     // previous manor and rotated tavern footprint
    [38,1,4,72,51,35],          // previous noble house
    [27,1,33,83,35,67],         // previous tithe barn
    [-23,1,-20,23,34,20],       // previous central fountain/square
    [40,1,-3,66,30,25],        // bakery footprint including rotated placement
    [-8,1,42,8,32,54],
    [30,1,-35,46,24,-21],
    [50,1,-35,66,24,-21],
    [30,1,20,46,24,36],
    [50,1,20,66,24,36],
    [-70,1,-45,-46,25,-25],
    [56,1,42,72,25,62],
    [-76,1,66,-60,25,84],
    [6,1,-11,19,34,3],
    [35,0,-35,43,7,-27],
    [60,0,-35,68,7,-27]
  ];
  for(const b of boxes)yield* townFillGen(d,b[0],b[1],b[2],b[3],b[4],b[5],"minecraft:air");
}
function* placeTownOlivaresStructuresGen(d){
  // Original structure files are kept intact. Rotate only the three buildings
  // whose actual entrance doors must face the nearest established town road.
  const structures=[
    {id:"rpg:market_square",x:-20,z:-17,width:41,depth:35},
    {id:"rpg:guildhall",x:30,z:-51,width:31,depth:17},
    {id:"rpg:corner_tavern",x:-78,z:-58,width:33,depth:22},
    {id:"rpg:bakery",x:43,z:-2,width:21,depth:23,rotation:"Rotate90"},
    {id:"rpg:blacksmith_forge",x:30,z:37,width:33,depth:20,rotation:"Rotate180"}
  ];
  const available=new Set(world.structureManager.getPackStructureIds());
  for(const s of structures){
    if(!available.has(s.id))throw new Error("[TownBuild] 구조물을 행동팩에서 찾을 수 없습니다: "+s.id);
    yield* townFillGen(d,s.x,-2,s.z,s.x+s.width-1,60,s.z+s.depth-1,"minecraft:air");
    const origin={x:s.x,y:TOWN_BASE_Y-2,z:s.z};
    if(s.rotation)world.structureManager.place(s.id,d,origin,{rotation:s.rotation});
    else world.structureManager.place(s.id,d,origin);
    for(let dx=0;dx<s.width;dx++)for(let dz=0;dz<s.depth;dz++){
      const block=d.getBlock({x:s.x+dx,y:origin.y,z:s.z+dz});
      if(block&&block.typeId==="minecraft:grass_block")block.setType("minecraft:stone_bricks");
    }
    console.warn("[TownBuild] Olivares 원본 구조물 배치 완료: "+s.id+" @ "+s.x+","+origin.y+","+s.z+(s.rotation?" "+s.rotation:""));
    yield;
  }
}
function* sealTownBuildingWindowsGen(d) {
  // Close walk-through gaps in exterior window openings while preserving placed doors.
  const footprints=[
    {x:-20,z:-17,width:41,depth:35},
    {x:30,z:-51,width:31,depth:17},
    {x:-78,z:-58,width:33,depth:22},
    {x:43,z:-2,width:21,depth:23},
    {x:30,z:37,width:33,depth:20}
  ];
  let count=0;
  for(const f of footprints){
    const walls=[];
    for(let x=f.x;x<f.x+f.width;x++){walls.push([x,f.z]);walls.push([x,f.z+f.depth-1]);}
    for(let z=f.z+1;z<f.z+f.depth-1;z++){walls.push([f.x,z]);walls.push([f.x+f.width-1,z]);}
    for(const [x,z] of walls){
      let y=TOWN_BASE_Y+1;
      while(y<=TOWN_BASE_Y+9){
        const b=d.getBlock({x,y,z});
        if(!b||b.typeId!=="minecraft:air"){y++;continue;}
        const start=y;
        while(y<=TOWN_BASE_Y+9){
          const q=d.getBlock({x,y,z});
          if(!q||q.typeId!=="minecraft:air")break;
          y++;
        }
        const end=y-1;
        const below=d.getBlock({x,y:start-1,z});
        const above=d.getBlock({x,y:end+1,z});
        const height=end-start+1;
        if(height>=1&&height<=3&&below&&above&&
           below.typeId!=="minecraft:air"&&above.typeId!=="minecraft:air"){
          for(let fillY=start;fillY<=end;fillY++){
            townSetBlock(d,x,fillY,z,"minecraft:glass_pane");
            if(++count%160===0)yield;
          }
        }
      }
    }
  }
  console.warn("[TownBuild] 건물 외벽 창문 통과 구멍 유리판으로 차단 완료");
}
function* buildTownInnInteriorGen(d) {
  // Corner Tavern is rotated another 90 degrees clockwise to Rotate0.
  const place=(lx,y,lz,type)=>{
    const x=-78+lx,z=-58+lz;
    townSetBlock(d,x,y,z,type);
  };
  // Tables use fence supports and slabs only; remove the misplaced stair-shaped table pieces.
  for(const [x,z] of [[10,5],[16,5],[7,14]]){
    place(x,TOWN_BASE_Y+1,z,"minecraft:spruce_fence");
    place(x,TOWN_BASE_Y+2,z,"minecraft:spruce_slab");
    for(const [dx,dz] of [[-1,0],[1,0],[0,1]])
      place(x+dx,TOWN_BASE_Y+1,z+dz,"minecraft:air");
  }
  // Remove the plank base beneath the tavern counter; keep the upper counter surface.
  for(let z=5;z<=8;z++){
    place(24,TOWN_BASE_Y+1,z,"minecraft:air");
    place(24,TOWN_BASE_Y+2,z,"minecraft:spruce_slab");
  }
  place(24,TOWN_BASE_Y+1,4,"minecraft:barrel");
  place(24,TOWN_BASE_Y+1,9,"minecraft:barrel");
  place(5,TOWN_BASE_Y+1,14,"minecraft:bookshelf");
  place(6,TOWN_BASE_Y+1,15,"minecraft:chest");
  for(const [x,z] of [[12,8],[20,8],[7,15]])
    place(x,TOWN_BASE_Y+4,z,"minecraft:lantern");
  console.warn("[TownInn] 시계 방향 추가 회전 기준 내부 카운터·테이블 수정 완료");
  yield;
}
function* buildTownInnStaircaseGen(d) {
  // One-block-wide internal stair run from the ground floor to the upper-floor landing.
  const worldPos=(lx,lz)=>({x:-78+lx,z:-58+lz});
  for(let step=0;step<7;step++){
    const pos=worldPos(3,2+step);
    const y=TOWN_BASE_Y+1+step;
    townSetBlock(d,pos.x,y+1,pos.z,"minecraft:air");
    townSetBlock(d,pos.x,y+2,pos.z,"minecraft:air");
    try{
      const block=d.getBlock({x:pos.x,y,z:pos.z});
      block.setPermutation(BlockPermutation.resolve("minecraft:spruce_stairs",{
        "minecraft:cardinal_direction":"east",
        "upside_down_bit":false
      }));
    }catch(error){
      townSetBlock(d,pos.x,y,pos.z,"minecraft:spruce_stairs");
      console.warn("[TownInn] 계단 방향 설정 실패: "+error);
    }
    if(step%3===0)yield;
  }
  for(const [lx,lz] of [[3,9],[4,9],[3,10],[4,10]]){
    const pos=worldPos(lx,lz);
    townSetBlock(d,pos.x,TOWN_BASE_Y+7,pos.z,"minecraft:spruce_planks");
    townSetBlock(d,pos.x,TOWN_BASE_Y+8,pos.z,"minecraft:air");
    townSetBlock(d,pos.x,TOWN_BASE_Y+9,pos.z,"minecraft:air");
  }
  console.warn("[TownInn] 1층-2층 내부 계단 및 상층 출입구 생성 완료");
  yield;
}
function* placeTownGreenhouseGen(d){
  const id="rpg:greenhouse";
  const available=new Set(world.structureManager.getPackStructureIds());
  if(!available.has(id))throw new Error("[TownBuild] 온실 원본 구조물을 행동팩에서 찾을 수 없습니다: "+id);
  // Clear the previous open-air farm inside its established footprint.
  yield* townFillGen(d,-90,-2,35,-45,30,85,"minecraft:air");
  // The imported Olivares greenhouse is 41x32x30; place it centered in the old farm plot.
  // Rotate the original structure so the intended front faces the road and the annex remains behind the main building for farming.
  world.structureManager.place(id,d,{x:-88,y:TOWN_BASE_Y-2,z:44},{rotation:"Rotate180"});
  // Remove the previously misplaced doorway inside the main building.
  townSetBlock(d,-68,TOWN_BASE_Y+1,52,"minecraft:air");
  townSetBlock(d,-68,TOWN_BASE_Y+2,52,"minecraft:air");
  // The annex/main-building connection has a two-block-thick wall.
  // Clear both wall layers, then install one door in the inner layer.
  for(const wallX of [-49,-48]){
    townSetBlock(d,wallX,TOWN_BASE_Y+1,60,"minecraft:air");
    townSetBlock(d,wallX,TOWN_BASE_Y+2,60,"minecraft:air");
  }
  const sideDoorPlaced=townSetDoor(d,-49,TOWN_BASE_Y+1,60,"minecraft:dark_oak_door","west");
  if(!sideDoorPlaced)throw new Error("[TownBuild] 온실 오른쪽 이중 벽 내부문을 배치하지 못했습니다.");
  console.warn("[TownBuild] Olivares 원본 온실 및 별관-본관 내부문 배치 완료: "+id+" @ -88,"+(TOWN_BASE_Y-1)+",44");
  yield;
}
function* clearTownWaterGen(d) {
  // Keep the fixed Y=0 town site dry before placing the imported buildings.
  // The outer moat is outside this scan and is created afterwards.
  let count = 0;
  for (let x = -100; x <= 100; x++) {
    for (let z = -100; z <= 100; z++) {
      for (let y = TOWN_BASE_Y; y <= TOWN_BASE_Y + 12; y++) {
        const block = d.getBlock({ x, y, z });
        if (block && (block.typeId === "minecraft:water" || block.typeId === "minecraft:flowing_water")) {
          block.setType("minecraft:air");
        }
        if (++count % 200 === 0) yield;
      }
    }
  }
  console.warn("[TownBuild] 마을 내부 Y=0~12의 기존 물 블록 제거 완료");
}

function* restoreTownFarmSurroundingGroundGen(d) {
  // placeTownGreenhouseGen clears a larger rectangle than the greenhouse itself.
  // Restore the exposed ground around the original greenhouse/farm footprint.
  let count = 0;
  for (let x = -90; x <= -45; x++) {
    for (let z = 35; z <= 85; z++) {
      const insideGreenhouse = x >= -88 && x <= -48 && z >= 44 && z <= 75;
      if (!insideGreenhouse) {
        townSetBlock(d,x,TOWN_BASE_Y-1,z,"minecraft:grass_block");
      }
      if (++count % 180 === 0) yield;
    }
  }
  console.warn("[TownFarm] 온실 외곽의 비워진 지면 복구 완료");
}

function* buildTownFarmPlotGen(d) {
  let count = 0;
  // Rebuild solid subsoil beneath the existing rear field to remove the cavity.
  for (let x = -87; x <= -50; x++) {
    for (let z = 77; z <= 84; z++) {
      for (let y = TOWN_BASE_Y - 8; y <= TOWN_BASE_Y - 2; y++) {
        townSetBlock(d,x,y,z,"minecraft:dirt");
        if (++count % 180 === 0) yield;
      }
    }
  }
  count = 0;
  for (let x = -87; x <= -50; x++) {
    for (let z = 77; z <= 84; z++) {
      if (z === 79 || z === 82) {
        townSetBlock(d, x, TOWN_BASE_Y - 1, z, "minecraft:water");
      } else {
        townSetBlock(d, x, TOWN_BASE_Y - 1, z, "minecraft:farmland");
        const crop = z === 77 || z === 83 ? "minecraft:wheat" :
          z === 78 || z === 84 ? "minecraft:carrots" :
          z === 80 ? "minecraft:potatoes" : "minecraft:beetroots";
        townSetBlock(d, x, TOWN_BASE_Y, z, crop);
      }
      if (++count % 120 === 0) yield;
    }
  }
  console.warn("[TownFarm] 온실 뒤편 농부 전용 경작지 생성 완료");
}

function* buildTownJobAreasGen(d) {
  let count = 0;
  const y = TOWN_BASE_Y;
  // Remove the former external smithing yard and restore its natural ground.
  // Keep the established stone-brick road running through its western edge.
  for(let x=66;x<=96;x++) for(let z=34;z<=68;z++) {
    for(let dy=0;dy<=4;dy++) townSetBlock(d,x,y+dy,z,"minecraft:air");
    if(!(x>=63&&x<=70&&z===51)) townSetBlock(d,x,y-1,z,"minecraft:grass_block");
    if(++count%160===0) yield;
  }
  // Place every smithing station one block above the previous buried level.
  const smithyWorkY = y + 1;
  for(const [x,z,id] of [
    [36,42,"minecraft:smithing_table"],[40,42,"minecraft:anvil"],
    [44,42,"minecraft:grindstone"],[48,42,"minecraft:blast_furnace"],
    [52,42,"minecraft:stonecutter"],[56,42,"minecraft:crafting_table"],
    [36,50,"minecraft:barrel"],[40,50,"minecraft:barrel"],
    [44,50,"minecraft:chest"],[48,50,"minecraft:anvil"]
  ]) townSetBlock(d,x,smithyWorkY,z,id);
  // Farmer service and storage yard behind the existing crop rows.
  for(let x=-91;x<=-46;x++) for(let z=87;z<=99;z++) {
    const edge=x===-91||x===-46||z===87||z===99;
    const gate=(x===-69&&(z===87||z===99))||(z===93&&(x===-91||x===-46));
    if(edge&&!gate) townSetBlock(d,x,y,z,"minecraft:oak_fence");
    if(!edge) townSetBlock(d,x,y-1,z,"minecraft:dirt");
    if(++count%160===0) yield;
  }
  for(const [x,z] of [[-69,87],[-69,99],[-91,93],[-46,93]]) {
    townSetBlock(d,x,y,z,"minecraft:air"); townSetBlock(d,x,y+1,z,"minecraft:air");
  }
  // Install the requested door at the existing main entrance without changing the yard footprint.
  if(!townSetDoor(d,-69,y,87,"minecraft:oak_door","north"))
    console.warn("[TownFarm] 농부 작업장 정문 설치 실패");
  for(const [x,z,id] of [
    [-86,90,"minecraft:composter"],[-82,90,"minecraft:composter"],
    [-70,90,"minecraft:cauldron"],[-78,90,"minecraft:barrel"],[-74,90,"minecraft:barrel"],
    [-60,90,"minecraft:hay_block"],[-56,90,"minecraft:hay_block"],
    [-86,96,"minecraft:barrel"],[-82,96,"minecraft:chest"],
    [-56,96,"minecraft:water"],[-52,96,"minecraft:water"]
  ]) townSetBlock(d,x,y,z,id);
  for(const [x,z] of [[-87,92],[-50,92],[-87,97],[-50,97]]) {
    townSetBlock(d,x,y,z,"minecraft:lantern"); townSetBlock(d,x,y+1,z,"minecraft:oak_fence");
  }
  console.warn("[TownJobAreas] 대장장이 작업 설비를 대장장이 건물 내부로 이동하고 농부 전용 작업·보관 구역 유지");
}
function* buildTownBenchGen(d,x,z){
  for(let i=0;i<2;i++){
    townSetBlock(d,x+i,0,z,"minecraft:stone_brick_wall");
    townSetBlock(d,x+i,1,z,"minecraft:oak_slab");
    townSetBlock(d,x+i,1,z+1,"minecraft:dark_oak_trapdoor");
  }
  yield;
}
function* buildTownLampGen(d,x,z,roadDx,roadDz){
  // Remove the previous lamp's exact wall, arm, and lantern blocks.
  for(let y=0;y<=4;y++){
    const block=d.getBlock({x,y,z});
    if(block&&block.typeId==="minecraft:stone_brick_wall")townSetBlock(d,x,y,z,"minecraft:air");
  }
  const oldLantern=d.getBlock({x,y:4,z});
  if(oldLantern&&oldLantern.typeId==="minecraft:lantern")townSetBlock(d,x,4,z,"minecraft:air");
  const oldArmX=x+roadDx,oldArmZ=z+roadDz;
  const oldArm=d.getBlock({x:oldArmX,y:2,z:oldArmZ});
  if(oldArm&&oldArm.typeId==="minecraft:dark_oak_fence")townSetBlock(d,oldArmX,2,oldArmZ,"minecraft:air");
  const oldArmLantern=d.getBlock({x:oldArmX,y:1,z:oldArmZ});
  if(oldArmLantern&&oldArmLantern.typeId==="minecraft:lantern")townSetBlock(d,oldArmX,1,oldArmZ,"minecraft:air");
  for(const side of [-1,1]){
    const oldFence=d.getBlock({x:x+side,y:3,z});
    if(oldFence&&oldFence.typeId==="minecraft:dark_oak_fence")townSetBlock(d,x+side,3,z,"minecraft:air");
  }
  // Five dark-oak fences form the vertical post.
  for(let y=0;y<=4;y++)townSetBlock(d,x,y,z,"minecraft:dark_oak_fence");
  // The sixth fence extends toward the road; the lantern hangs directly below it.
  const armX=x+roadDx,armZ=z+roadDz;
  townSetBlock(d,armX,4,armZ,"minecraft:dark_oak_fence");
  townSetBlock(d,armX,3,armZ,"minecraft:lantern");
  yield;
}
function* buildTownWallAndMoatGen(d) {
  const edge = 103;
  const wallHalfDepth = 2;
  const gateHalfWidth = 4;
  let count = 0;

  // Clear the previous one-block wall and its pointed crenellations in the new
  // five-block wall footprint, then rebuild it as a continuous solid wall.
  for (let t = -edge; t <= edge; t++) {
    for (let depth = -wallHalfDepth; depth <= wallHalfDepth; depth++) {
      for (const [x, z] of [
        [-edge + depth, t], [edge + depth, t],
        [t, -edge + depth], [t, edge + depth]
      ]) {
        if (Math.abs(t) <= gateHalfWidth) {
          for (let y = TOWN_BASE_Y - 1; y <= TOWN_BASE_Y + 8; y++) {
            townSetBlock(d, x, y, z, "minecraft:air");
          }
          continue;
        }
        townSetBlock(d, x, TOWN_BASE_Y - 1, z, "minecraft:stone_bricks");
        for (let y = TOWN_BASE_Y; y <= TOWN_BASE_Y + 8; y++) {
          townSetBlock(d, x, y, z,
            y === TOWN_BASE_Y + 8 ? "minecraft:stone_brick_slab" : "minecraft:stone_bricks");
        }
        if (++count % 120 === 0) yield;
      }
    }
  }

  // Four matching stepped masonry arches sit directly over the existing bridge crossings.
  // The clear passage is nine blocks wide; the two gate piers stand just outside it.
  const gateWalls = [
    { axis: "z", edge: -edge },
    { axis: "z", edge: edge },
    { axis: "x", edge: -edge },
    { axis: "x", edge: edge }
  ];
  for (const gate of gateWalls) {
    for (let depth = -wallHalfDepth; depth <= wallHalfDepth; depth++) {
      for (let t = -5; t <= 5; t++) {
        const x = gate.axis === "z" ? t : gate.edge + depth;
        const z = gate.axis === "z" ? gate.edge + depth : t;
        const height = Math.abs(t) === 5 ? 8 : Math.min(8, 9 - Math.abs(t));
        for (let y = TOWN_BASE_Y; y <= TOWN_BASE_Y + height; y++) {
          townSetBlock(d, x, y, z, "minecraft:stone_bricks");
        }
        if (++count % 120 === 0) yield;
      }
    }
  }

  // Keep the moat sealed below the walking surface and rebuild its four bridges.
  for (let t = -112; t <= 112; t++) {
    for (let r = 104; r <= 112; r++) {
      for (const [x,z] of [[r,t],[-r,t],[t,r],[t,-r]]) {
        for (const y of [TOWN_BASE_Y-1,TOWN_BASE_Y]) {
          const block=d.getBlock({x,y,z});
          if (block && (block.typeId==="minecraft:water" || block.typeId==="minecraft:flowing_water")) {
            block.setType("minecraft:air");
          }
        }
      }
    }
  }

  for (let t = -111; t <= 111; t++) {
    for (const [x,z] of [
      [105,t],[-105,t],[t,105],[t,-105],
      [111,t],[-111,t],[t,111],[t,-111]
    ]) {
      townSetBlock(d,x,TOWN_BASE_Y-1,z,"minecraft:stone_bricks");
    }
  }

  for (let t = -110; t <= 110; t++) {
    for (let r = 106; r <= 110; r++) {
      for (const [x, z] of [[r,t],[-r,t],[t,r],[t,-r]]) {
        const bridge = (Math.abs(x) <= 5 && Math.abs(z) >= 103) ||
          (Math.abs(z) <= 5 && Math.abs(x) >= 103);
        townSetBlock(d, x, TOWN_BASE_Y - 2, z, "minecraft:stone_bricks");
        townSetBlock(d, x, TOWN_BASE_Y, z, "minecraft:air");
        if (bridge) {
          townSetBlock(d, x, TOWN_BASE_Y - 1, z, "minecraft:stone_bricks");
          townSetBlock(d, x, TOWN_BASE_Y + 1, z, "minecraft:air");
          const railing = (Math.abs(z) === 5 && Math.abs(x) >= 106) ||
            (Math.abs(x) === 5 && Math.abs(z) >= 106);
          if (railing) townSetBlock(d, x, TOWN_BASE_Y, z, "minecraft:stone_brick_wall");
        } else {
          townSetBlock(d, x, TOWN_BASE_Y - 1, z, "minecraft:water");
        }
        if (++count % 160 === 0) yield;
      }
    }
  }
  console.warn("[TownDefense] 5블록 두께·9블록 높이 성벽과 9블록 통행폭 아치형 다리문 4곳 생성 완료");
}

function* buildTownTreeGen(d,x,z){
  // Rebuild the complete trunk and persistent layered crown to prevent leaf decay.
  yield* townFillGen(d,x,0,z,x,5,z,"minecraft:spruce_log");
  let count=0;
  for(let y=3;y<=7;y++){
    const radius=y===3||y===7?1:2;
    for(let dx=-radius;dx<=radius;dx++)for(let dz=-radius;dz<=radius;dz++){
      if(Math.abs(dx)+Math.abs(dz)>radius*2-1)continue;
      try{d.getBlock({x:x+dx,y,z:z+dz}).setPermutation(BlockPermutation.resolve("minecraft:oak_leaves",{"persistent_bit":true,"update_bit":false}));}
      catch{townSetBlock(d,x+dx,y,z+dz,"minecraft:oak_leaves");}
      if(++count%100===0)yield;
    }
  }
  try{d.getBlock({x,y:8,z}).setPermutation(BlockPermutation.resolve("minecraft:oak_leaves",{"persistent_bit":true,"update_bit":false}));}
  catch{townSetBlock(d,x,8,z,"minecraft:oak_leaves");}
  yield;
}
function* generateTownWorld(d,ids){
  TOWN_BASE_Y=0;
  try{
    console.warn("[Town] Olivares 원본 구조물 마을 v40 생성 시작");
    yield* clearLegacyTownBuildingsGen(d);
    yield* clearTownWaterGen(d);
    yield* placeTownOlivaresStructuresGen(d);
    yield* sealTownBuildingWindowsGen(d);
    yield* buildTownInnInteriorGen(d);
    yield* buildTownInnStaircaseGen(d);
    yield* placeTownGreenhouseGen(d);
    yield* restoreTownFarmSurroundingGroundGen(d);
    yield* buildTownFarmPlotGen(d);
    yield* buildTownWallAndMoatGen(d);
    for (const oldRepairNpc of d.getEntities({ tags: ["town_npc_repair"] })) {
      try { oldRepairNpc.remove(); } catch {}
    }
    // Buildings and farm plots are complete; pave roads last so their clearing volumes cannot erase them.
    for(const a of [[0,20,0,110,5],[0,-20,0,-110,5],[24,0,110,0,5],[-24,0,-110,0,5],[-88,-24,88,-24,3],[-88,24,88,24,3]])
      yield* buildTownRoadGen(d,...a);
    for(const p of [[-88,-48],[82,-48],[82,48],[-48,-82],[48,-82],[-48,82],[48,82]])
      yield* buildTownTreeGen(d,p[0],p[1]);
    // Roadside trees: placed outside road widths and clear of the existing building footprints.
    for(const p of [[-7,-40],[7,-40],[-7,-20],[7,-20],[-7,20],[7,20],[-7,40],[7,40],[-25,-32],[25,-32],[-25,32],[25,32]])
      yield* buildTownTreeGen(d,p[0],p[1]);
    for(const p of [[-28,-18],[28,-18],[-28,18],[28,18],[-28,-28],[28,-28],[-28,28],[28,28]])
      yield* buildTownBenchGen(d,p[0],p[1]);
    for(const z of [-80,-60,-36,36,60,80]){
      yield* buildTownLampGen(d,-4,z,1,0);yield* buildTownLampGen(d,4,z,-1,0);
    }
    for(const x of [-80,-60,-36,36,72,80]){
      yield* buildTownLampGen(d,x,-4,0,1);yield* buildTownLampGen(d,x,4,0,-1);
    }
    // Remove the dirt-and-flower patch behind the former food merchant position.
    for(let x=75;x<=87;x+=4)for(const z of [10,16]){
      townSetBlock(d,x,TOWN_BASE_Y-1,z,"minecraft:grass_block");
      townSetBlock(d,x,TOWN_BASE_Y,z,"minecraft:air");
      townSetBlock(d,x,TOWN_BASE_Y+1,z,"minecraft:air");
    }
    yield* buildTownJobAreasGen(d);
    spawnTownNpc(d,"mineral",39,-31,"광물상");
    spawnTownNpc(d,"seeds",64,-31,"농산물상");
    spawnTownNpc(d,"food",47,20,"음식상");
    spawnTownNpc(d,"general",62,20,"잡화상");
    spawnTownNpc(d,"inn",-61,-35,"여관 주인");
    spawnTownNpc(d,"guild",45,-43,"길드 안내원");
    world.setDynamicProperty(TOWN_BASE_Y_KEY,0);
    TOWN_GENERATION_RETRY_COUNT = 0;
    world.setDynamicProperty(TOWN_STYLE_VERSION_KEY,40);
    world.setDynamicProperty(TOWN_GENERATED_KEY,true);
    console.warn("[Town] Olivares 원본 구조물 마을 v40 생성 완료");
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
  if(world.getDynamicProperty(TOWN_STYLE_VERSION_KEY)>=40&&world.getDynamicProperty(TOWN_GENERATED_KEY)===true)return;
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

const PLAYER_RETURN_X_KEY = "rpg_return_x";
const PLAYER_RETURN_Y_KEY = "rpg_return_y";
const PLAYER_RETURN_Z_KEY = "rpg_return_z";
const PLAYER_RETURN_DIMENSION_KEY = "rpg_return_dimension";

function savePlayerReturnLocation(player) {
  try {
    const location = player.location;
    player.setDynamicProperty(PLAYER_RETURN_X_KEY, location.x);
    player.setDynamicProperty(PLAYER_RETURN_Y_KEY, location.y);
    player.setDynamicProperty(PLAYER_RETURN_Z_KEY, location.z);
    player.setDynamicProperty(PLAYER_RETURN_DIMENSION_KEY, player.dimension.id);
  } catch (error) {
    console.warn(`[Town] 플레이어 위치 저장 실패: ${error}`);
  }
}

function restorePlayerReturnLocation(player) {
  try {
    const x = player.getDynamicProperty(PLAYER_RETURN_X_KEY);
    const y = player.getDynamicProperty(PLAYER_RETURN_Y_KEY);
    const z = player.getDynamicProperty(PLAYER_RETURN_Z_KEY);
    const dimensionId = player.getDynamicProperty(PLAYER_RETURN_DIMENSION_KEY);
    if (![x, y, z].every(value => typeof value === "number") ||
        typeof dimensionId !== "string" || !dimensionId) return false;
    const dimension = world.getDimension(dimensionId);
    player.teleport({ x, y, z }, { dimension });
    return true;
  } catch (error) {
    console.warn(`[Town] 저장 위치 복원 실패: ${error}`);
    return false;
  }
}

function teleportToTown(player) {
  try {
    player.teleport({ x: 0.5, y: TOWN_BASE_Y + 2, z: 12.5 }, {
      dimension: world.getDimension("overworld"),
      facingLocation: { x: 0.5, y: TOWN_BASE_Y + 2, z: 0.5 }
    });
    system.runTimeout(() => savePlayerReturnLocation(player), 5);
    player.sendMessage("§a[마을 귀환] §f중앙 마을 광장으로 이동했습니다.");
  } catch (error) {
    player.sendMessage("§c마을 귀환에 실패했습니다. 잠시 후 다시 시도하세요.");
    console.warn(`[Town] 귀환 실패: ${error}`);
  }
}

function handleTownFirstSpawn(player, initialSpawn) {
  if (!initialSpawn) return;
  const savedX = player.getDynamicProperty(PLAYER_RETURN_X_KEY);
  const savedDimension = player.getDynamicProperty(PLAYER_RETURN_DIMENSION_KEY);
  if (typeof savedX === "number" && typeof savedDimension === "string" && savedDimension) {
    system.runTimeout(() => restorePlayerReturnLocation(player), 20);
    return;
  }

  startTownGeneration();
  let checks = 0;
  const waitForTown = () => {
    if (world.getDynamicProperty(TOWN_GENERATED_KEY) === true &&
        world.getDynamicProperty(TOWN_STYLE_VERSION_KEY) >= 37) {
      teleportToTown(player);
      return;
    }
    checks++;
    if (checks < 1200) system.runTimeout(waitForTown, 20);
    else player.sendMessage("§e[마을] 생성이 아직 진행 중입니다. 잠시 후 /scriptevent town:return 로 이동하세요.");
  };
  system.runTimeout(waitForTown, 20);
}

// 위치는 1초마다 갱신해 월드를 종료해도 마지막 이동 지점을 복원한다.
system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    if (typeof player.getDynamicProperty(PLAYER_RETURN_X_KEY) === "number") {
      savePlayerReturnLocation(player);
    }
  }
}, 20);

const TOWN_TRANSFER_REQUESTS_KEY="rpg_town_transfer_requests_v1";
function loadTownTransferRequests(){try{const raw=world.getDynamicProperty(TOWN_TRANSFER_REQUESTS_KEY);return typeof raw==="string"&&raw?JSON.parse(raw):[];}catch{return[];}}
function saveTownTransferRequests(rows){try{world.setDynamicProperty(TOWN_TRANSFER_REQUESTS_KEY,JSON.stringify(rows));return true;}catch(e){console.warn("[TownTransfer] "+e);return false;}}
function showTownBalance(player){player.sendMessage(`§6[보유 자금] §e${getTownMoney(player)}G`);}
function showTownTransferMenu(player){
  new ActionFormData().title("§6G 송금").body("내 보유 자금: §e"+getTownMoney(player)+"G\n받는 플레이어가 수락해야 송금이 완료됩니다.")
  .button("§e플레이어에게 G 보내기").button("§a받은 송금 요청 확인").button("§6내 잔액 확인").button("§7닫기")
  .show(player).then(r=>{if(r.canceled)return;if(r.selection===0)showTownTransferRecipientList(player);else if(r.selection===1)showTownPendingTransfers(player);else if(r.selection===2)showTownBalance(player);}).catch(()=>{});
}
function showTownTransferRecipientList(sender){
  const targets=world.getAllPlayers().filter(p=>p.id!==sender.id);if(!targets.length){sender.sendMessage("§c송금할 플레이어가 없습니다.");return;}
  const form=new ActionFormData().title("§6송금 대상 선택").body("G를 보낼 플레이어를 선택하세요.");for(const p of targets)form.button(p.name);form.button("§7취소");
  form.show(sender).then(r=>{if(r.canceled||r.selection===targets.length)return;const target=targets[r.selection];
    if(!target||!world.getAllPlayers().some(p=>p.id===target.id)){sender.sendMessage("§c대상 플레이어가 접속을 종료했습니다.");return;}
    new ModalFormData().title("§6G 송금").textField("보낼 금액 (G)","예: 100").show(sender).then(result=>{
      if(result.canceled)return;const raw=String(result.formValues?.[0]??"").trim();if(!/^\\d+$/.test(raw)){sender.sendMessage("§c1 이상의 정수를 입력하세요.");return;}
      const amount=Number(raw);if(!Number.isSafeInteger(amount)||amount<1||amount>1000000000){sender.sendMessage("§c금액이 올바르지 않습니다.");return;}
      if(getTownMoney(sender)<amount){sender.sendMessage("§c보유 자금이 부족합니다.");return;}
      const rows=loadTownTransferRequests().filter(q=>q.status==="pending");if(rows.filter(q=>q.toId===target.id).length>=10){sender.sendMessage("§c상대의 대기 요청이 너무 많습니다.");return;}
      rows.push({id:String(Date.now())+"_"+String(system.currentTick)+"_"+sender.id,fromId:sender.id,fromName:sender.name,toId:target.id,toName:target.name,amount,status:"pending",createdAt:Date.now()});
      if(!saveTownTransferRequests(rows)){sender.sendMessage("§c요청 저장 실패");return;}
      sender.sendMessage("§a"+target.name+"에게 "+amount+"G 송금 요청을 보냈습니다.");
      target.sendMessage("§6[송금 요청] §f"+sender.name+"님이 §e"+amount+"G§f를 요청했습니다. §a/scriptevent town:requests§f에서 수락 또는 거절하세요.");
    }).catch(()=>{});
  }).catch(()=>{});
}
function showTownPendingTransfers(player){
  const rows=loadTownTransferRequests().filter(q=>q.toId===player.id&&q.status==="pending");if(!rows.length){player.sendMessage("§7받은 요청이 없습니다.");return;}
  const form=new ActionFormData().title("§6받은 송금 요청").body("수락해야 입금됩니다. 거절하면 취소됩니다.");for(const q of rows)form.button(q.fromName+" · "+q.amount+"G");form.button("§7닫기");
  form.show(player).then(r=>{if(r.canceled||r.selection===rows.length)return;const q=rows[r.selection];if(q)showTownTransferDecision(player,q.id);}).catch(()=>{});
}
function showTownTransferDecision(player,id){
  const q=loadTownTransferRequests().find(v=>v.id===id&&v.toId===player.id&&v.status==="pending");if(!q){player.sendMessage("§c이미 처리된 요청입니다.");return;}
  new ActionFormData().title("§6송금 수락 여부").body(q.fromName+"님이 "+q.amount+"G를 보내려고 합니다.\n수락하면 즉시 입금됩니다.")
  .button("§a수락").button("§c거절").show(player).then(r=>{if(!r.canceled)settleTownTransfer(player,id,r.selection===0);}).catch(()=>{});
}
function settleTownTransfer(recipient,id,accept){
  const rows=loadTownTransferRequests(),q=rows.find(v=>v.id===id&&v.toId===recipient.id&&v.status==="pending");if(!q){recipient.sendMessage("§c이미 처리된 요청입니다.");return;}
  if(accept){
    const money=loadTownMoney(),balance=Math.max(0,Math.floor(Number(money[q.fromId])||0));
    if(balance<q.amount){q.status="cancelled";saveTownTransferRequests(rows);recipient.sendMessage("§c보내는 사람의 잔액 부족으로 취소되었습니다.");return;}
    money[q.fromId]=balance-q.amount;money[recipient.id]=Math.max(0,Math.floor(Number(money[recipient.id])||0))+q.amount;
    saveTownMoney(money);q.status="accepted";saveTownTransferRequests(rows);recipient.sendMessage("§a"+q.fromName+"님에게서 "+q.amount+"G를 받았습니다.");
    const sender=world.getAllPlayers().find(p=>p.id===q.fromId);if(sender)sender.sendMessage("§a"+recipient.name+"님이 수락해 "+q.amount+"G 송금 완료!");
  }else{q.status="declined";saveTownTransferRequests(rows);recipient.sendMessage("§7송금 요청을 거절했습니다.");const sender=world.getAllPlayers().find(p=>p.id===q.fromId);if(sender)sender.sendMessage("§c"+recipient.name+"님이 송금 요청을 거절했습니다.");}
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
      ? "§e" + price + "G §7→ §f" + name + "\n§7상점 재고: " + count + "개\n§7내 보유 자금: §6" + getTownMoney(player) + "G"
      : "§f" + name + " §7→ §e" + price + "G\n§7내 보유 수량: " + count + "개");
  form.button("1개");
  form.button("5개");
  form.button("10개");
  form.button("전부");
  form.button("취소");
  form.show(player).then(result => {
    if (result.canceled || result.selection === 4) return;
    const requested = result.selection === 0 ? 1 :
      result.selection === 1 ? 5 :
      result.selection === 2 ? 10 : count;
    const amount = Math.min(requested, count);
    if (amount < 1) {
      player.sendMessage("§c거래할 수량이 없습니다.");
      return;
    }
    const total = price * amount;
    if (mode === "buy") {
      if (marketItem.stock < amount || getTownMoney(player) < total) {
        player.sendMessage(marketItem.stock < amount ? "§c상점 재고가 부족합니다." : "§c자금이 부족합니다.");
        return;
      }
      const before = [];
      for (let i = 0; i < inventory.size; i++) {
        const item = inventory.getItem(i);
        before.push(item ? item.clone() : undefined);
      }
      try {
        const purchasedItem = new ItemStack(typeId, amount);
        if (customName) purchasedItem.nameTag = customName;
        if (inventory.addItem(purchasedItem)) throw new Error("inventory full");
        if (!changeTownMoney(player, -total)) throw new Error("money debit failed");
        recordTownTrade(shopId, typeId, amount, "buy");
        player.sendMessage("§a구매 완료: " + name + " x" + amount + " · -" + total + "G");
      } catch (error) {
        for (let i = 0; i < before.length; i++) {
          try { inventory.setItem(i, before[i]); } catch {}
        }
        player.sendMessage("§c구매에 실패했습니다. 인벤토리와 자금을 확인하세요.");
        console.warn("[TownShop] 구매 롤백: " + error);
      }
    } else {
      if (getItemCount(inventory, typeId) < amount) {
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
    const form = new ActionFormData().title("§6" + shop.title)
      .body(shop.greeting + "\n\n§6보유 자금: §e" + getTownMoney(player) + "G\n§7거래 목록에서 상점과 물품을 교환하세요.");
    form.button("§e§l거래 목록 열기");
    if (shopId === "general") form.button("§d탐험 지도 열람");
    form.button("§7닫기");
    form.show(player).then(r => {
      if (r.canceled) return;
      if (r.selection === 0) { showTownShopMenu(player, shopId, "trades"); return; }
      if (shopId === "general" && r.selection === 1) showExplorerMapAccess(player);
    });
    return;
  }
  if (mode === "trades") {
    const rows = [];
    for (const item of shop.sells) rows.push({ mode: "buy", item });
    if (shopId !== "food") {
      for (const item of shop.buys) rows.push({ mode: "sell", item });
    }
    if (!rows.length) return;
    const form = new ActionFormData().title("§6" + shop.title + " · 거래")
      .body("§7왼쪽: 상점이 판매 / 오른쪽: 상점이 매입\n§7보유 자금: §e" + getTownMoney(player) + "G");
    for (const row of rows) {
      const item = row.item;
      const price = getTownItemPrice(shopId, item[0], item[2]);
      if (row.mode === "buy") {
        const stock = getTownMarketItem(shopId, item[0]).stock;
        form.button("§e" + price + "G §7→ §f" + item[1] + "\n§7상점 재고: " + stock);
      } else {
        const owned = getItemCount(getPlayerInventory(player), item[0]);
        form.button("§f" + item[1] + " §7→ §e" + price + "G\n§7내 보유: " + owned);
      }
    }
    form.button("§7뒤로");
    form.show(player).then(r => {
      if (r.canceled) return;
      if (r.selection === rows.length) { showTownShopMenu(player, shopId); return; }
      const row = rows[r.selection];
      if (!row) return;
      if (row.mode === "sell" && shopId === "seeds" && getJob(player) !== "farmer") {
        player.sendMessage("§c농산물상에는 농부만 농산물을 판매할 수 있습니다.");
        return;
      }
      showTownTradeQuantity(player, shopId, row.mode, row.item);
    });
  }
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

system.runInterval(() => {
  try {
    const dimension = world.getDimension("overworld");
    for (const [shopId, anchor] of Object.entries(TOWN_NPC_ANCHORS)) {
      const entities = dimension.getEntities({ tags: ["town_npc_" + shopId] });
      for (let i = 0; i < entities.length; i++) {
        const npc = entities[i];
        if (i > 0) { try { npc.remove(); } catch {} continue; }
        const target = { x: anchor.x + 0.5, y: Number.isFinite(anchor.y) ? anchor.y : TOWN_BASE_Y + 1, z: anchor.z + 0.5 };
        const dx = npc.location.x - target.x, dy = npc.location.y - target.y, dz = npc.location.z - target.z;
        if (dx * dx + dy * dy + dz * dz > 0.04) npc.teleport(target);
      }
    }
  } catch (error) {
    console.warn("[TownNPC] 고정 위치 유지 실패: " + error);
  }
}, 20);

world.afterEvents.playerSpawn.subscribe((event) => {
  // Check the town build version on every join so existing worlds receive town updates.
  // Rejoining players keep their saved location; only first-time players use the town spawn flow.
  startTownGeneration();
  if (event.initialSpawn) handleTownFirstSpawn(event.player, true);
});

world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
  const block = event.block;
  const p = block.location;
  const isSmithCraftingTable = block.typeId === "minecraft:crafting_table" &&
    Math.floor(p.x) === 56 && Math.floor(p.y) === TOWN_BASE_Y + 1 &&
    Math.floor(p.z) === 42;
  if (isSmithCraftingTable) {
    if (getJob(event.player) !== "smith" || getJobLevel(event.player, "smith") < 1) {
      event.cancel = true;
      notify(event.player, "§c대장장이 Lv.1부터 사용할 수 있는 전용 제작대입니다.");
    }
    return;
  }
  if (!isTownRepairBlock(block)) return;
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
    if (event.id === "town:money" || event.id === "town:transfer") showTownTransferMenu(player);
    if (event.id === "town:requests") showTownPendingTransfers(player);
  }
});
