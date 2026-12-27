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
  for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){
    const y=townFindGroundY(d,x,z);
    townSetBlock(d,x,y,z,"minecraft:dirt_path");
    townSetBlock(d,x,y+1,z,"minecraft:air");townSetBlock(d,x,y+2,z,"minecraft:air");
    if(++n%80===0)yield;
  }
}
function* buildTownGableRoofGen(d,x1,z1,x2,z2,roofY,stair,under){
  // Full, continuous steep slate roof: stepped courses rise from both eaves to the ridge.
  const half=Math.floor((x2-x1)/2),ridge=Math.floor((x1+x2)/2);
  for(let layer=0;layer<=half;layer++){
    const y=roofY+layer,lx=x1+layer,rx=x2-layer;
    for(let z=z1;z<=z2;z++){
      for(let x=lx;x<=rx;x++)townSetBlock(d,x,y,z,under);
      townSetStair(d,lx,y,z,stair,"east");
      if(rx!==lx)townSetStair(d,rx,y,z,stair,"west");
      townSetBlock(d,lx,y-1,z,under);
      townSetBlock(d,rx,y-1,z,under);
    }
    yield;
  }
  // Ridge cap and overhanging eaves.
  for(let z=z1-1;z<=z2+1;z++){
    townSetBlock(d,ridge,roofY+half+1,z,under);
    townSetStair(d,x1,roofY,z,stair,"east",true);
    townSetStair(d,x2,roofY,z,stair,"west",true);
  }
}
function* clearLegacyTownBuildingsGen(d){
  const boxes=[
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
function* buildBelfryGen(d){
  // Belfry reference: 35 x 22 footprint, 74 blocks high.
  // Flemish brick cloth hall, arcade, paired dormers, stepped gables and staged tower.
  const x1=-17,x2=17,z1=-70,z2=-49;
  yield* townFillGen(d,-20,1,-73,20,75,-46,"minecraft:air");
  yield* townFillGen(d,x1,0,z1,x2,0,z2,"minecraft:stone_bricks");

  // Foundation and brick cloth hall, with dressed sandstone quoins and string courses.
  for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){
    const edge=x===x1||x===x2||z===z1||z===z2;
    if(!edge)continue;
    for(let y=1;y<=9;y++){
      const corner=(x===x1||x===x2)&&(z===z1||z===z2);
      const base=y<=2;
      const band=y===4||y===8;
      townSetBlock(d,x,y,z,corner||base||band?"minecraft:smooth_sandstone":"minecraft:bricks");
    }
  }
  // Cut-stone quoins at all four corners.
  for(const [cx,cz] of [[x1,z1],[x1,z2],[x2,z1],[x2,z2]]){
    for(let y=1;y<=10;y++){
      townSetBlock(d,cx,y,cz,y%3===0?"minecraft:chiseled_sandstone":"minecraft:cut_sandstone");
    }
  }

  // Market arcade: deep arches on the south-facing long hall frontage.
  for(const cx of [-13,-7,-1,5,11]){
    for(let y=1;y<=6;y++){
      townSetBlock(d,cx-2,y,z2,"minecraft:air");
      townSetBlock(d,cx+2,y,z2,"minecraft:air");
      townSetBlock(d,cx-2,y,z2-1,"minecraft:cut_sandstone");
      townSetBlock(d,cx+2,y,z2-1,"minecraft:cut_sandstone");
    }
    for(let dx=-2;dx<=2;dx++){
      townSetBlock(d,cx+dx,7,z2,"minecraft:cut_sandstone");
      townSetStair(d,cx+dx,7,z2-1,"minecraft:sandstone_stairs",dx<0?"east":"west",true);
    }
    townSetBlock(d,cx,1,z2,"minecraft:polished_andesite");
  }

  // Tall mullioned windows and stone drip moulds on the other elevations.
  for(const z of [z1+4,z1+10,z1+16,z2-4,z2-10,z2-16]){
    for(let y=3;y<=7;y++){
      townSetBlock(d,x1,y,z,"minecraft:glass_pane");
      townSetBlock(d,x2,y,z,"minecraft:glass_pane");
    }
    townSetBlock(d,x1,8,z,"minecraft:smooth_sandstone");
    townSetBlock(d,x2,8,z,"minecraft:smooth_sandstone");
  }
  for(const x of [-12,-6,0,6,12]){
    for(let y=3;y<=7;y++)townSetBlock(d,x,y,z1,"minecraft:glass_pane");
    townSetBlock(d,x,8,z1,"minecraft:smooth_sandstone");
  }

  // Two dormers on the steep slate roof.
  yield* buildTownGableRoofGen(d,x1+1,z1+1,x2-1,z2-1,10,"minecraft:deepslate_tile_stairs","minecraft:deepslate_tiles");
  for(const z of [z1+5,z2-5]){
    for(let k=0;k<=4;k++){
      for(let x=-4+k;x<=4-k;x++){
        townSetBlock(d,x,10+k,z,"minecraft:bricks");
        if(k===0||Math.abs(x)===4-k)townSetBlock(d,x,10+k,z,"minecraft:cut_sandstone");
      }
    }
    for(let y=11;y<=13;y++)townSetBlock(d,0,y,z,"minecraft:glass_pane");
    townSetBlock(d,0,14,z,"minecraft:cut_sandstone");
  }

  // Raised Flemish stepped gables at both ends of the hall.
  for(const z of [z1,z2]){
    for(let k=0;k<=6;k++){
      const half=7-k;
      for(let x=-half;x<=half;x++){
        const edge=Math.abs(x)===half||k===0||k===6;
        townSetBlock(d,x,10+k,z,edge?"minecraft:cut_sandstone":"minecraft:bricks");
      }
      if(k<6)yield;
    }
    townSetBlock(d,0,17,z,"minecraft:chiseled_sandstone");
  }

  // Tower footprint sits within the hall footprint. Its stages total 74 blocks.
  const tx1=-6,tx2=6,tz1=-66,tz2=-54;
  // Lower stage: massive brick shaft with stone corner quoins and a deep portal.
  for(let y=1;y<=19;y++){
    for(let x=tx1;x<=tx2;x++)for(let z=tz1;z<=tz2;z++){
      const edge=x===tx1||x===tx2||z===tz1||z===tz2;
      const corner=(x===tx1||x===tx2)&&(z===tz1||z===tz2);
      townSetBlock(d,x,y,z,edge?(corner?"minecraft:cut_sandstone":"minecraft:bricks"):"minecraft:air");
    }
    if(y%3===0)yield;
  }
  for(const y of [5,10,15,19]){
    for(let x=tx1-1;x<=tx2+1;x++)for(let z=tz1-1;z<=tz2+1;z++)
      if(x===tx1-1||x===tx2+1||z===tz1-1||z===tz2+1)
        townSetBlock(d,x,y,z,"minecraft:smooth_sandstone");
  }

  // Deep recessed portal on the south face, framed by layered sandstone arches.
  for(let y=1;y<=9;y++)for(let x=-3;x<=3;x++)townSetBlock(d,x,y,tz2,"minecraft:air");
  for(let depth=0;depth<=3;depth++){
    for(let y=1;y<=10;y++){
      townSetBlock(d,-4,y,tz2-depth,"minecraft:cut_sandstone");
      townSetBlock(d,4,y,tz2-depth,"minecraft:cut_sandstone");
    }
    for(let x=-4;x<=4;x++)townSetBlock(d,x,10,tz2-depth,"minecraft:smooth_sandstone");
  }
  for(let y=1;y<=8;y++){
    townSetBlock(d,-3,y,tz2-1,"minecraft:dark_oak_planks");
    townSetBlock(d,3,y,tz2-1,"minecraft:dark_oak_planks");
  }
  for(const x of [-5,5])for(let y=1;y<=12;y++)
    townSetBlock(d,x,y,tz2+1,y%3===0?"minecraft:chiseled_sandstone":"minecraft:cut_sandstone");

  // Clasping buttresses rise in stepped offsets and finish as four corner pinnacles.
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
    const bx=sx<0?tx1-1:tx2+1,bz=sz<0?tz1-1:tz2+1;
    for(let y=1;y<=25;y++){
      const inset=y<9?0:y<17?1:2;
      for(let dx=0;dx<=inset;dx++)for(let dz=0;dz<=inset;dz++){
        const px=bx+sx*dx,pz=bz+sz*dz;
        townSetBlock(d,px,y,pz,y%5===0?"minecraft:chiseled_sandstone":"minecraft:cut_sandstone");
      }
      if(y%5===0)yield;
    }
    for(let y=26;y<=30;y++)townSetBlock(d,bx,y,bz,"minecraft:sandstone_wall");
    townSetBlock(d,bx,31,bz,"minecraft:lightning_rod");
  }

  // First offset and middle tower stage, with pronounced sandstone cornice.
  for(let y=20;y<=31;y++){
    const inset=y>=28?1:0;
    for(let x=tx1+inset;x<=tx2-inset;x++)for(let z=tz1+inset;z<=tz2-inset;z++){
      const edge=x===tx1+inset||x===tx2-inset||z===tz1+inset||z===tz2-inset;
      townSetBlock(d,x,y,z,edge?(y===20||y===31?"minecraft:smooth_sandstone":"minecraft:bricks"):"minecraft:air");
    }
    if(y%3===0)yield;
  }

  // Four circular blue-and-gold clock faces with blackstone hubs and gold hands.
  for(const side of ["north","south","east","west"]){
    for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){
      const r=Math.sqrt(a*a+b*b);
      if(r>5)continue;
      const ring=r>=4.35;
      let x,y=26,z;
      if(side==="north"||side==="south"){x=a;y=26+b;z=side==="north"?tz1-1:tz2+1;}
      else{x=side==="west"?tx1-1:tx2+1;y=26+b;z=-60+a;}
      townSetBlock(d,x,y,z,ring?"minecraft:gold_block":"minecraft:lapis_block");
    }
    let hx=0,hz=0;
    if(side==="north"||side==="south")hz=side==="north"?tz1-2:tz2+2;
    else{hx=side==="west"?tx1-2:tx2+2;hz=-60;}
    townSetBlock(d,hx,26,hz,"minecraft:polished_blackstone_bricks");
    for(let n=1;n<=3;n++){
      if(side==="north"||side==="south")townSetBlock(d,hx+n,26+n,hz,"minecraft:gold_block");
      else townSetBlock(d,hx,26+n,hz,"minecraft:gold_block");
    }
  }
  for(let x=tx1-1;x<=tx2+1;x++)for(let z=tz1-1;z<=tz2+1;z++)
    if(x===tx1-1||x===tx2+1||z===tz1-1||z===tz2+1)
      townSetBlock(d,x,32,z,"minecraft:cut_sandstone");

  // Bell chamber: traceried sandstone openings and dark-oak louvres.
  for(let y=33;y<=48;y++){
    for(let x=tx1;x<=tx2;x++)for(let z=tz1;z<=tz2;z++){
      const edge=x===tx1||x===tx2||z===tz1||z===tz2;
      const corner=(x===tx1||x===tx2)&&(z===tz1||z===tz2);
      let block=edge?(corner?"minecraft:cut_sandstone":"minecraft:sandstone"):"minecraft:air";
      const opening=y>=37&&y<=45&&((x===tx1||x===tx2)?Math.abs(z+60)<=2:Math.abs(x)<=2);
      if(opening)block="minecraft:air";
      townSetBlock(d,x,y,z,block);
    }
    if(y%3===0)yield;
  }
  for(const side of ["north","south","east","west"]){
    for(let y=37;y<=45;y++){
      for(let n=-2;n<=2;n++){
        let x,z;
        if(side==="north"||side==="south"){x=n;z=side==="north"?tz1:tz2;}
        else{x=side==="west"?tx1:tx2;z=-60+n;}
        if(Math.abs(n)===2||y===37||y===45)townSetBlock(d,x,y,z,"minecraft:sandstone_wall");
        else townSetBlock(d,x,y,z,"minecraft:dark_oak_trapdoor");
      }
    }
  }
  // Interior oak bell frame and two bells.
  for(const x of [-3,3])for(const z of [-63,-57])for(let y=38;y<=46;y++)
    townSetBlock(d,x,y,z,"minecraft:dark_oak_log");
  for(const [x,z] of [[-1,-60],[1,-60]])townSetBlock(d,x,42,z,"minecraft:bell");

  // Corbel table and balustrade above the bell chamber.
  for(let x=tx1-1;x<=tx2+1;x++)for(let z=tz1-1;z<=tz2+1;z++){
    townSetBlock(d,x,49,z,"minecraft:cut_sandstone");
    if(x===tx1-1||x===tx2+1||z===tz1-1||z===tz2+1)
      townSetBlock(d,x,50,z,"minecraft:sandstone_wall");
  }

  // Sandstone octagon with lancet-like narrow openings.
  for(let y=51;y<=59;y++){
    const inset=y<=55?0:Math.floor((y-55)/2);
    for(let x=tx1+inset;x<=tx2-inset;x++)for(let z=tz1+inset;z<=tz2-inset;z++){
      const corner=(x===tx1+inset||x===tx2-inset)&&(z===tz1+inset||z===tz2-inset);
      const edge=x===tx1+inset||x===tx2-inset||z===tz1+inset||z===tz2-inset;
      if(edge&&!corner){
        const slit=(x===0||z===-60)&&y>=54&&y<=58;
        townSetBlock(d,x,y,z,slit?"minecraft:air":"minecraft:sandstone");
      }
    }
    if(y%3===0)yield;
  }

  // Four corner turrets with slender oxidised-copper needle spires.
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
    const bx=sx<0?tx1-2:tx2+2,bz=sz<0?tz1-2:tz2+2;
    for(let y=51;y<=65;y++){
      const radius=y<59?1:0;
      for(let dx=-radius;dx<=radius;dx++)for(let dz=-radius;dz<=radius;dz++){
        if(Math.abs(dx)+Math.abs(dz)<=radius+1)
          townSetBlock(d,bx+dx,y,bz+dz,y%2===0?"minecraft:oxidized_cut_copper":"minecraft:weathered_cut_copper");
      }
    }
    for(let y=66;y<=70;y++)townSetBlock(d,bx,y,bz,"minecraft:deepslate_tile_stairs");
    townSetBlock(d,bx,71,bz,"minecraft:lightning_rod");
  }

  // Green copper crown: corbelled bell roof, open lantern, needle and gilded orb.
  for(let y=60;y<=69;y++){
    const radius=Math.max(1,6-Math.floor((y-60)/2));
    for(let dx=-radius;dx<=radius;dx++)for(let dz=-radius;dz<=radius;dz++){
      if(Math.max(Math.abs(dx),Math.abs(dz))===radius)
        townSetBlock(d,dx,y,-60+dz,y%2===0?"minecraft:oxidized_cut_copper":"minecraft:weathered_cut_copper");
    }
    if(y===62||y===66){
      for(let dx=-radius;dx<=radius;dx++){
        townSetBlock(d,dx,y,-60-radius,"minecraft:oxidized_copper");
        townSetBlock(d,dx,y,-60+radius,"minecraft:oxidized_copper");
      }
      for(let dz=-radius+1;dz<radius;dz++){
        townSetBlock(d,-radius,y,-60+dz,"minecraft:oxidized_copper");
        townSetBlock(d,radius,y,-60+dz,"minecraft:oxidized_copper");
      }
    }
  }
  for(const x of [-2,2])for(const z of [-62,-58])for(let y=68;y<=71;y++)
    townSetBlock(d,x,y,z,"minecraft:oxidized_cut_copper");
  for(let y=70;y<=72;y++)townSetBlock(d,0,y,-60,"minecraft:oxidized_copper");
  townSetBlock(d,0,73,-60,"minecraft:gold_block");
  townSetBlock(d,0,74,-60,"minecraft:lightning_rod");

  // Lanterns at the deep portal.
  for(const x of [-5,5]){
    townSetBlock(d,x,4,tz2+2,"minecraft:chain");
    townSetBlock(d,x,3,tz2+2,"minecraft:lantern");
  }
}
function* buildGreatHallGen(d){
  // Olivares Builds: Tudor brick great hall, traceried windows, buttresses and solar wing.
  const x1=31,x2=73,z1=-49,z2=-22;
  yield* townFillGen(d,29,1,-52,75,39,-19,"minecraft:air");
  yield* townFillGen(d,x1,0,z1,x2,0,z2,"minecraft:polished_tuff");
  for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){
    const edge=x===x1||x===x2||z===z1||z===z2;
    if(edge)for(let y=1;y<=11;y++){
      const corner=(x===x1||x===x2)&&(z===z1||z===z2);
      townSetBlock(d,x,y,z,corner||y===1||y===6?"minecraft:smooth_sandstone":"minecraft:mud_bricks");
    }
  }
  for(const x of [36,43,50,57,64,70]){
    for(let y=2;y<=10;y++)townSetBlock(d,x,y,z1,"minecraft:smooth_sandstone");
    for(let y=4;y<=9;y++){townSetBlock(d,x-1,y,z1,"minecraft:glass_pane");townSetBlock(d,x+1,y,z1,"minecraft:glass_pane");}
    townSetBlock(d,x,10,z1,"minecraft:sandstone_wall");
    for(const y of [3,7,11])townSetBlock(d,x,y,z1,"minecraft:sandstone");
  }
  // Stepped buttresses that rise into pinnacles.
  for(const x of [34,42,50,58,66,70])for(const z of [z1-1,z2+1]){
    for(let y=1;y<=13;y++)townSetBlock(d,x,y,z,y%4===0?"minecraft:chiseled_sandstone":"minecraft:cut_sandstone");
    townSetBlock(d,x,14,z,"minecraft:sandstone_wall");
  }
  // Porch tower with battlemented parapet.
  for(let y=1;y<=17;y++){
    for(let x=58;x<=69;x++)for(let z=-28;z<=-20;z++){
      const edge=x===58||x===69||z===-28||z===-20;
      townSetBlock(d,x,y,z,edge?"minecraft:mud_bricks":"minecraft:air");
    }
    if(y%4===0)yield;
  }
  for(let x=57;x<=70;x++)for(let z=-29;z<=-19;z++)
    if(x===57||x===70||z===-29||z===-19)townSetBlock(d,x,18,z,"minecraft:stone_brick_wall");
  yield* buildTownGableRoofGen(d,x1+1,z1+1,x2-1,z2-1,12,"minecraft:deepslate_tile_stairs","minecraft:deepslate_tiles");
  // Exposed oak hammer-beam trusses inside the hall.
  for(let z=z1+3;z<=z2-3;z+=5){
    for(let x=x1+2;x<=x2-2;x+=2)townSetBlock(d,x,11,z,"minecraft:dark_oak_log");
    for(const x of [x1+3,x2-3])townSetStair(d,x,10,z,"minecraft:dark_oak_stairs",x<x2/2?"east":"west",true);
  }
  // Solar wing and tall chimney.
  for(let x=34;x<=47;x++)for(let z=-30;z<=-21;z++){
    const edge=x===34||x===47||z===-30||z===-21;
    if(edge)for(let y=1;y<=14;y++)townSetBlock(d,x,y,z,"minecraft:smooth_sandstone");
  }
  for(let y=15;y<=23;y++)townSetBlock(d,44,y,-24,"minecraft:bricks");
  townSetBlock(d,44,24,-24,"minecraft:campfire");
}
function* buildManorHouseGen(d){
  // Olivares Builds: H-plan honey-stone manor with bay windows, turret and chimneys.
  const x1=-82,x2=-43,z1=-49,z2=-23;
  yield* townFillGen(d,-84,1,-51,-41,32,-21,"minecraft:air");
  yield* townFillGen(d,x1,0,z1,x2,0,z2,"minecraft:stone_bricks");
  const wings=[[-82,-68],[-57,-43]];
  for(const wing of wings){
    for(let x=wing[0];x<=wing[1];x++)for(let z=z1;z<=z2;z++){
      const edge=x===wing[0]||x===wing[1]||z===z1||z===z2;
      if(edge)for(let y=1;y<=15;y++){
        const trim=y===1||y===8||x===wing[0]||x===wing[1];
        townSetBlock(d,x,y,z,trim?"minecraft:smooth_sandstone":"minecraft:sandstone");
      }
    }
  }
  // Cross-wing connector and two-storey porch.
  for(let x=-68;x<=-57;x++)for(let z=-43;z<=-29;z++){
    const edge=x===-68||x===-57||z===-43||z===-29;
    if(edge)for(let y=1;y<=13;y++)townSetBlock(d,x,y,z,"minecraft:sandstone");
  }
  for(let y=1;y<=18;y++)for(let z=-42;z<=-36;z++){
    townSetBlock(d,-62,y,z,(y===1||y===18||z===-42||z===-36)?"minecraft:cut_sandstone":"minecraft:air");
  }
  // Mullioned windows and projecting bay windows.
  for(const x of [-78,-74,-70,-54,-50,-46])for(let y=4;y<=12;y++){
    townSetBlock(d,x,y,z1,"minecraft:glass_pane");
    townSetBlock(d,x,y,z2,"minecraft:glass_pane");
  }
  for(const x of [-79,-78,-77,-55,-54,-53])for(let z=-38;z<=-34;z++)
    townSetBlock(d,x,9,z,"minecraft:cut_sandstone");
  // Round stair turret.
  for(let y=1;y<=24;y++){
    for(const [dx,dz] of [[0,-3],[2,-2],[3,0],[2,2],[0,3],[-2,2],[-3,0],[-2,-2]])
      townSetBlock(d,-62+dx,y,-35+dz,"minecraft:smooth_sandstone");
    if(y%4===0)yield;
  }
  for(let y=20;y<=28;y++)townSetBlock(d,-62,y,-35,"minecraft:deepslate_tile_stairs");
  // Stone-slate roofs and chimney stacks.
  for(const cx of [-75,-50]){
    yield* buildTownGableRoofGen(d,cx-7,-51,cx+7,-21,16,"minecraft:stone_brick_stairs","minecraft:stone_bricks");
    for(let y=16;y<=25;y++)townSetBlock(d,cx,y,-25,"minecraft:bricks");
    townSetBlock(d,cx,26,-25,"minecraft:campfire");
  }
}
function* buildNobleHouseGen(d){
  // Olivares Builds: grey stone base, jettied timber floors, twin gables and stair turret.
  const x1=42,x2=68,z1=8,z2=30;
  yield* townFillGen(d,40,1,6,70,48,33,"minecraft:air");
  yield* townFillGen(d,x1,0,z1,x2,0,z2,"minecraft:polished_andesite");
  for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){
    const edge=x===x1||x===x2||z===z1||z===z2;
    if(edge)for(let y=1;y<=8;y++){
      townSetBlock(d,x,y,z,"minecraft:stone_bricks");
      if(y===4)townSetBlock(d,x,y,z,"minecraft:polished_andesite");
    }
  }
  // Round carriage arch.
  for(let y=1;y<=6;y++)for(let x=53;x<=57;x++)townSetBlock(d,x,y,z2,"minecraft:air");
  for(let x=52;x<=58;x++)townSetBlock(d,x,7,z2,"minecraft:stone_brick_stairs");
  // Two jettied half-timbered floors.
  for(const y of [9,18]){
    yield* townFillGen(d,x1-1,y,z1-1,x2+1,y,z2+1,"minecraft:dark_oak_planks");
    for(let x=x1-1;x<=x2+1;x++)for(let z=z1-1;z<=z2+1;z++){
      const edge=x===x1-1||x===x2+1||z===z1-1||z===z2+1;
      if(edge)for(let h=1;h<=8;h++){
        const cross=(h===2||h===6)&&((x+z)%2===0);
        townSetBlock(d,x,y+h,z,cross?"minecraft:dark_oak_log":(h===1||h===8?"minecraft:dark_oak_log":"minecraft:calcite"));
      }
    }
    for(let x=x1+2;x<=x2-2;x+=5)for(let h=3;h<=6;h++)townSetBlock(d,x,y+h,z2+1,"minecraft:glass_pane");
  }
  // Octagonal stair turret and twin roof gables.
  for(let y=1;y<=32;y++)for(const [dx,dz] of [[0,-4],[3,-3],[4,0],[3,3],[0,4],[-3,3],[-4,0],[-3,-3]])
    townSetBlock(d,44+dx,y,19+dz,y<=8?"minecraft:stone_bricks":"minecraft:dark_oak_log");
  for(const cx of [49,62]){
    for(let k=0;k<=7;k++){
      for(let x=cx-5+k;x<=cx+5-k;x++){
        townSetBlock(d,x,27+k,z1-1,"minecraft:deepslate_tiles");
        townSetBlock(d,x,27+k,z2+1,"minecraft:deepslate_tiles");
      }
      yield;
    }
    townSetBlock(d,cx,35,z1-1,"minecraft:lightning_rod");
    townSetBlock(d,cx,35,z2+1,"minecraft:lightning_rod");
  }
  for(let y=28;y<=36;y++)townSetBlock(d,44,y,19,"minecraft:deepslate_tile_stairs");
}
function* buildTitheBarnGen(d){
  // Olivares Builds: 49 x 24 rubble-stone tithe barn with buttresses and oak aisle frame.
  const x1=31,x2=79,z1=38,z2=62;
  yield* townFillGen(d,29,1,35,81,32,65,"minecraft:air");
  yield* townFillGen(d,x1,0,z1,x2,0,z2,"minecraft:stone");
  for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){
    const edge=x===x1||x===x2||z===z1||z===z2;
    if(edge)for(let y=1;y<=13;y++){
      const trim=y===1||y===13;
      townSetBlock(d,x,y,z,trim?"minecraft:stone_bricks":"minecraft:cobblestone");
    }
  }
  // Stepped buttresses at each roof truss.
  for(let x=x1+3;x<=x2-3;x+=7)for(const z of [z1-1,z2+1]){
    for(let y=1;y<=12;y++)townSetBlock(d,x,y,z,y%3===0?"minecraft:andesite":"minecraft:stone_bricks");
    townSetBlock(d,x,13,z,"minecraft:andesite_wall");
  }
  // Twin pointed cart porches and large wagon doors.
  for(const cx of [43,67]){
    for(let y=1;y<=8;y++)for(let x=cx-4;x<=cx+4;x++)
      townSetBlock(d,x,y,z2,"minecraft:air");
    for(let k=0;k<=5;k++)for(let x=cx-5+k;x<=cx+5-k;x++)
      townSetBlock(d,x,8+k,z2,"minecraft:stone_bricks");
    for(let x=cx-5;x<=cx+5;x++)townSetBlock(d,x,1,z2,"minecraft:spruce_planks");
  }
  // Great steep tiled roof and raised gables.
  yield* buildTownGableRoofGen(d,x1+1,z1+1,x2-1,z2-1,14,"minecraft:mud_brick_stairs","minecraft:mud_bricks");
  for(const z of [z1,z2])for(let k=0;k<=7;k++)for(let x=x1+5+k;x<=x2-5-k;x++)
    townSetBlock(d,x,14+k,z,"minecraft:stone_bricks");
  // Exposed oak aisled frame inside.
  for(let x=x1+3;x<=x2-3;x+=8){
    for(const z of [z1+3,z2-3])for(let y=1;y<=14;y++)townSetBlock(d,x,y,z,"minecraft:dark_oak_log");
    for(let z=z1+3;z<=z2-3;z+=2)townSetBlock(d,x,14,z,"minecraft:dark_oak_log");
  }
  for(let z=z1+4;z<=z2-4;z+=5)for(let x=x1+4;x<=x2-4;x+=2)
    townSetBlock(d,x,12,z,"minecraft:dark_oak_log");
}
function* buildTownFountainGen(d){
  // Enlarged circular fountain: a full round stone foundation, circular basin and central spout.
  yield* townFillGen(d,-13,1,-13,13,9,13,"minecraft:air");
  for(let x=-12;x<=12;x++)for(let z=-12;z<=12;z++){
    const distance=Math.sqrt(x*x+z*z);
    if(distance<=12.5)townSetBlock(d,x,0,z,"minecraft:polished_andesite");
    if(distance>=10.5&&distance<=11.5){
      townSetBlock(d,x,1,z,"minecraft:stone_bricks");
      townSetBlock(d,x,2,z,"minecraft:stone_bricks");
    }
    if(distance<=9.5)townSetBlock(d,x,1,z,"minecraft:water");
  }
  // Keep the existing raised central spout and four water cascades.
  yield* townFillGen(d,-1,2,-1,1,3,1,"minecraft:polished_andesite");
  townSetBlock(d,0,4,0,"minecraft:water");
  for(const side of ["north","south","east","west"]){
    for(let step=1;step<=3;step++){
      const y=4-step;
      const x=side==="east"?step:side==="west"?-step:0;
      const z=side==="south"?step:side==="north"?-step:0;
      townSetBlock(d,x,y,z,"minecraft:water");
      townSetStair(d,x,y-1,z,"minecraft:stone_brick_stairs",side);
    }
    yield;
  }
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
    console.warn("[Town] Olivares 건축물 기반 마을 v13 생성 시작");
    yield* clearLegacyTownBuildingsGen(d);
    yield* buildTownFountainGen(d);
    yield* buildBelfryGen(d);
    yield* buildGreatHallGen(d);
    yield* buildManorHouseGen(d);
    yield* buildNobleHouseGen(d);
    yield* buildTitheBarnGen(d);
    // Buildings and farm plots are complete; pave roads last so their clearing volumes cannot erase them.
    for(const a of [[0,16,0,88,5],[0,-16,0,-88,5],[16,0,88,0,5],[-16,0,-88,0,5],[-88,-24,88,-24,3],[-88,24,88,24,3]])
      yield* buildTownRoadGen(d,...a);
    // Farm plot remains at its existing protected location.
    yield* townFillGen(d,-90,0,35,-45,0,85,"minecraft:dirt");
    for(let x=-88;x<=-47;x++)for(let z=38;z<=82;z++){
      townSetBlock(d,x,0,z,x%7===0?"minecraft:water":"minecraft:farmland");
      if((x+z)%180===0)yield;
    }
    for(const p of [[-82,-48],[-82,48],[82,-48],[82,48],[-48,-82],[48,-82],[-48,82],[48,82]])
      yield* buildTownTreeGen(d,p[0],p[1]);
    // Roadside trees: placed outside road widths and clear of the existing building footprints.
    for(const p of [[-7,-40],[7,-40],[-7,-20],[7,-20],[-7,20],[7,20],[-7,40],[7,40],[-25,-32],[25,-32],[-25,32],[25,32]])
      yield* buildTownTreeGen(d,p[0],p[1]);
    for(const p of [[-12,-12],[-12,12],[12,-12],[12,12],[-24,-20],[24,-20],[-24,20],[24,20]])
      yield* buildTownBenchGen(d,p[0],p[1]);
    for(const z of [-80,-60,-36,36,60,80]){
      yield* buildTownLampGen(d,-4,z);yield* buildTownLampGen(d,4,z);
    }
    for(const x of [-80,-60,-36,36,60,80]){
      yield* buildTownLampGen(d,x,-4);yield* buildTownLampGen(d,x,4);
    }
    for(const [x,z,id] of [[23,38,"minecraft:cornflower"],[27,38,"minecraft:poppy"],[31,38,"minecraft:azure_bluet"],[35,38,"minecraft:dandelion"],[23,44,"minecraft:oxeye_daisy"],[35,44,"minecraft:allium"]]){
      townSetBlock(d,x,0,z,"minecraft:dirt");townSetBlock(d,x,1,z,id);
    }
    spawnTownNpc(d,"mineral",39,-31,"광물상");
    spawnTownNpc(d,"seeds",64,-31,"농산물상");
    spawnTownNpc(d,"food",47,20,"음식상");
    spawnTownNpc(d,"general",62,20,"잡화상");
    spawnTownNpc(d,"inn",-61,-35,"여관 주인");
    spawnTownNpc(d,"repair",64,52,"수리 담당");
    spawnTownNpc(d,"guild",0,-43,"길드 안내원");
    world.setDynamicProperty(TOWN_BASE_Y_KEY,0);
    TOWN_GENERATION_RETRY_COUNT = 0;
    world.setDynamicProperty(TOWN_STYLE_VERSION_KEY,13);
    world.setDynamicProperty(TOWN_GENERATED_KEY,true);
    console.warn("[Town] Olivares 건축물 기반 마을 v13 생성 완료");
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
  if(world.getDynamicProperty(TOWN_STYLE_VERSION_KEY)>=13&&world.getDynamicProperty(TOWN_GENERATED_KEY)===true)return;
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
