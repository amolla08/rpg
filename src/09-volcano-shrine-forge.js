const BLACKSMITH_FORGE = {
  x: 700,
  z: 700,
  floorY: 13,
  interiorWidth: 13,
  interiorHeight: 14
};
// ========================================
// 화산 강화 구역 전체 배치
// ========================================

const VOLCANO_FORGE_AREA = {
  floorY: 135,
  lavaRoom: { minX: 703, maxX: 712, minZ: 695, maxZ: 705 },
  lodestoneRoom: { minX: 713, maxX: 721, minZ: 696, maxZ: 704 },
  doorRoom: { minX: 712, maxX: 713, minZ: 699, maxZ: 701 },
  lavaCorridor: { minX: 698, maxX: 702, minZ: 698, maxZ: 702, minY: 136, maxY: 169 }
};

const VOLCANO_AUTO_DOOR = {
  // 수직 용암통로에서 용암통로방으로 나가는 측면 자동문
  x: 702, z: 700, y: VOLCANO_FORGE_AREA.floorY + 1,
  width: 3, height: 4,
  closedBlock: "minecraft:polished_blackstone_bricks",
  openBlock: "minecraft:air",
  open: false, activated: true
};

const VOLCANO_ROOM_DOOR = {
  // 용암통로방 오른쪽 벽의 레버식 문
  x: 712, y: VOLCANO_FORGE_AREA.floorY + 1, z: 700,
  height: 4, open: false
};

const VOLCANO_FORGE_ENTRY_LODESTONE = {
  x: 717, y: VOLCANO_FORGE_AREA.floorY + 1, z: 700
};

// 추후 특수 강화 기능에서 사용하는 위치 판정 함수
function isInsideBlacksmithForge(location) {
  const half = 7;

  return (
    location.x >= BLACKSMITH_FORGE.x - half &&
    location.x <= BLACKSMITH_FORGE.x + half &&
    location.z >= BLACKSMITH_FORGE.z - half &&
    location.z <= BLACKSMITH_FORGE.z + half &&
    location.y >= BLACKSMITH_FORGE.floorY + 1 &&
    location.y <= BLACKSMITH_FORGE.floorY + 14
  );
}

function* generateVolcanoShrineAndForge(dimension) {
  let count = 0;
  let failedWrites = 0;
  const put = (x, y, z, type) => {
    try {
      const block = dimension.getBlock({ x, y, z });
      if (!block) { failedWrites++; return; }
      block.setType(type);
    } catch (error) {
      failedWrites++;
    }
    count++;
  };

  const shrineY = VOLCANO.baseY + VOLCANO.height - 7; // Y=170, 용암 호수(Y=169) 바로 위
  const cx = VOLCANO.x;
  const cz = VOLCANO.z;

  console.warn("[VolcanoStructure] 분화구 공중 신전 생성 시작");

  // 1. 용암 위에 떠 있는 35x35 고대 신전 바닥
  for (let dx = -17; dx <= 17; dx++) {
    for (let dz = -17; dz <= 17; dz++) {
      if (Math.abs(dx) + Math.abs(dz) > 31) continue;
      if (dx === 0 && dz === 0) continue;
      const edge = Math.abs(dx) === 17 || Math.abs(dz) === 17;
      const type = edge ? "minecraft:cracked_polished_blackstone_bricks"
        : ((dx + dz) % 7 === 0 ? "minecraft:polished_blackstone" : "minecraft:polished_blackstone_bricks");
      put(cx + dx, shrineY, cz + dz, type);
      if (count % 200 === 0) yield;
    }
  }

  // 2. 네 모서리의 거대한 기둥
  for (const sx of [-14, 14]) {
    for (const sz of [-14, 14]) {
      for (let y = shrineY + 1; y <= shrineY + 13; y++) {
        put(cx + sx, y, cz + sz, y % 4 === 0
          ? "minecraft:chiseled_polished_blackstone"
          : "minecraft:polished_blackstone_bricks");
        if (count % 200 === 0) yield;
      }
    }
  }

  // 3. 중앙 제단: 11x11 테두리와 용암 잠수 지점
  for (let dx = -5; dx <= 5; dx++) {
    for (let dz = -5; dz <= 5; dz++) {
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== 5) continue;
      put(cx + dx, shrineY + 1, cz + dz, "minecraft:chiseled_polished_blackstone");
      if (count % 200 === 0) yield;
    }
  }
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      if (Math.abs(dx) === 4 || Math.abs(dz) === 4) {
        put(cx + dx, shrineY + 1, cz + dz, "minecraft:polished_blackstone_bricks");
      }
    }
  }
  // Broad 7x7 source-lava basin instead of a single exposed lava block.
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      put(cx + dx, shrineY + 1, cz + dz, "minecraft:lava");
      if (count % 200 === 0) yield;
    }
  }

  // 4. 분화구 가장자리에서 신전으로 이어지는 3블록 폭 다리
  for (let x = cx + 18; x <= cx + 47; x++) {
    const progress = (x - (cx + 18)) / 29;
    const y = Math.floor(shrineY - progress * 4);
    for (let zo = -1; zo <= 1; zo++) {
      put(x, y, cz + zo, "minecraft:polished_blackstone_bricks");
      put(x, y + 1, cz + zo, "minecraft:air");
      put(x, y + 2, cz + zo, "minecraft:air");
    }
    if (count % 200 === 0) yield;
  }

    // ========================================
  // 5. 지하 강화 구역 전체 재건
  // 신전과 화산 지형은 유지하고, 기존의 꼬인 이중 통로/굴뚝만 제거한다.
  // ========================================

  const roomFloorY = VOLCANO_FORGE_AREA.floorY;
  const roomCeilingY = roomFloorY + BLACKSMITH_FORGE.interiorHeight + 1;
  const forgeFloorY = BLACKSMITH_FORGE.floorY;
  const forgeCeilingY = forgeFloorY + BLACKSMITH_FORGE.interiorHeight + 1;
  const lavaRoom = VOLCANO_FORGE_AREA.lavaRoom;
  const magnetRoom = VOLCANO_FORGE_AREA.lodestoneRoom;
  const shaftX = VOLCANO.x, shaftZ = VOLCANO.z;

  console.warn("[VolcanoStructure] 지하 강화 구역 v2 재건 시작");

  // 기존 던전과 겹치던 강화방 흔적은 던전 생성 전에 정리했다.
  // 여기서는 던전 내부를 지우지 않는다.
  // 구형 방과 통로를 제거하되 신전으로 이어지는 다리 블록은 보존한다.
  for(let x=698;x<=736;x++)for(let z=695;z<=705;z++)for(let y=135;y<=shrineY-1;y++){
    const bridgeY=x>=cx+18&&x<=cx+47?Math.floor(shrineY-((x-(cx+18))/29)*4):-999;
    if(z>=cz-1&&z<=cz+1&&y>=bridgeY&&y<=bridgeY+2)continue;
    put(x,y,z,"minecraft:air"); if(count%200===0)yield;
  }

  // Re-seal the crater lake after bridge construction and old-corridor cleanup.
  // Recreate source lava on both sides to remove dry seams left by the late bridge placement.
  const craterLakeY = VOLCANO.baseY + VOLCANO.height - 8;
  let lakeBlocks = 0;
  for (let dx = -36; dx <= 36; dx++) {
    for (let dz = -36; dz <= 36; dz++) {
      if (dx * dx + dz * dz > 36 * 36) continue;
      const x = cx + dx, z = cz + dz;
      const onBridge = x >= cx + 18 && x <= cx + 47 && Math.abs(z - cz) <= 1;
      if (!onBridge) put(x, craterLakeY, z, "minecraft:lava");
      if (++lakeBlocks % 200 === 0) yield;
    }
  }

  // A. 대장장이 전용 강화방: 두 방의 아래쪽에 둔 독립 공간.
  const forgeMinX=BLACKSMITH_FORGE.x-7,forgeMaxX=BLACKSMITH_FORGE.x+7;
  const forgeMinZ=BLACKSMITH_FORGE.z-7,forgeMaxZ=BLACKSMITH_FORGE.z+7;
  for(let x=forgeMinX;x<=forgeMaxX;x++)for(let z=forgeMinZ;z<=forgeMaxZ;z++){
    const edge=x===forgeMinX||x===forgeMaxX||z===forgeMinZ||z===forgeMaxZ;
    put(x,forgeFloorY,z,edge?"minecraft:polished_blackstone":"minecraft:polished_blackstone_bricks");
    put(x,forgeCeilingY,z,edge?"minecraft:chiseled_polished_blackstone":"minecraft:polished_blackstone_bricks");
    for(let y=forgeFloorY+1;y<forgeCeilingY;y++){
      put(x,y,z,edge?"minecraft:polished_blackstone_bricks":"minecraft:air");
      if(count%200===0)yield;
    }
  }
  for(let y=forgeFloorY+1;y<=forgeFloorY+4;y++)for(let z=BLACKSMITH_FORGE.z-1;z<=BLACKSMITH_FORGE.z+1;z++)put(forgeMaxX,y,z,"minecraft:air");
  // 중앙 특수 강화 작업대와 충분한 조명만 배치한다.
  put(BLACKSMITH_FORGE.x,forgeFloorY+1,BLACKSMITH_FORGE.z,"minecraft:lodestone");
  put(BLACKSMITH_FORGE.x,forgeFloorY+2,BLACKSMITH_FORGE.z,"minecraft:smithing_table");
  for(let x=forgeMinX+2;x<=forgeMaxX-2;x+=4)for(let z=forgeMinZ+2;z<=forgeMaxZ-2;z+=4)
    put(x,forgeCeilingY-1,z,"minecraft:sea_lantern");

  // Forge chamber interior: buttressed pillars, display plinths and wall storage.
  for(const [px,pz] of [[694,694],[706,694],[694,706],[706,706]]){
    for(let y=forgeFloorY+1;y<=forgeFloorY+10;y++)
      put(px,y,pz,y%4===0?"minecraft:chiseled_polished_blackstone":"minecraft:polished_blackstone_bricks");
    put(px,forgeFloorY+11,pz,"minecraft:polished_blackstone");
  }
  // Floor inlay frames the existing central workstation without blocking access.
  for(const [dx,dz] of [[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,-2],[-2,2],[2,2]])
    put(BLACKSMITH_FORGE.x+dx,forgeFloorY,BLACKSMITH_FORGE.z+dz,"minecraft:chiseled_polished_blackstone");
  for(const [x,z] of [[694,698],[694,702],[706,698],[706,702]]){
    put(x,forgeFloorY+1,z,"minecraft:barrel");
    put(x,forgeFloorY+2,z,"minecraft:polished_blackstone_brick_wall");
  }
  for(const [x,z] of [[696,696],[704,696],[696,704],[704,704]]){
    put(x,forgeFloorY+1,z,"minecraft:polished_blackstone_bricks");
    put(x,forgeFloorY+2,z,"minecraft:gold_block");
    put(x,forgeFloorY+3,z,"minecraft:chiseled_polished_blackstone");
  }

  // B. 용암통로방: 중앙 용암통로 동쪽에 수평 연결한다.
  for(let x=lavaRoom.minX;x<=lavaRoom.maxX;x++)for(let z=lavaRoom.minZ;z<=lavaRoom.maxZ;z++){
    const edge=x===lavaRoom.minX||x===lavaRoom.maxX||z===lavaRoom.minZ||z===lavaRoom.maxZ;
    put(x,roomFloorY,z,"minecraft:polished_blackstone_bricks");
    put(x,roomCeilingY,z,"minecraft:polished_blackstone_bricks");
    for(let y=roomFloorY+1;y<roomCeilingY;y++)put(x,y,z,edge?"minecraft:polished_basalt":"minecraft:air");
    if(count%200===0)yield;
  }
  // 용암통로방은 은은한 청록빛으로 밝힌다. 영혼 횃불은 일반 조명보다 빛이 약하다.
  for (const [x, z] of [[704,696],[711,696],[704,704],[711,704]])
    put(x, roomFloorY + 1, z, "minecraft:soul_torch");

  // C. 신전 중앙 용암 우물과 같은 좌표로 수직 하강하는 용암통로.
  const shaftTop=shrineY-1;
  for(let x=shaftX-2;x<=shaftX+2;x++)for(let z=shaftZ-2;z<=shaftZ+2;z++){
    const outer=Math.abs(x-shaftX)===2||Math.abs(z-shaftZ)===2;
    for(let y=roomFloorY+1;y<=shaftTop;y++){
      let type=outer?"minecraft:polished_blackstone_bricks":"minecraft:air";
      if(x===shaftX-1&&Math.abs(z-shaftZ)<=1)type="minecraft:lava";
      put(x,y,z,type); if(count%200===0)yield;
    }
  }
  // 용암통로 바닥. 플레이어가 바닥에 내려서 측면 자동문으로 나간다.
  for(let x=shaftX-2;x<=shaftX+2;x++)for(let z=shaftZ-2;z<=shaftZ+2;z++)
    put(x,roomFloorY,z,"minecraft:polished_blackstone_bricks");
  // 수직 용암통로에서 용암통로방으로 나가는 측면 자동문.
  for(let z=VOLCANO_AUTO_DOOR.z-1;z<=VOLCANO_AUTO_DOOR.z+1;z++)
    for(let y=VOLCANO_AUTO_DOOR.y;y<VOLCANO_AUTO_DOOR.y+VOLCANO_AUTO_DOOR.height;y++)
      put(VOLCANO_AUTO_DOOR.x,y,z,VOLCANO_AUTO_DOOR.closedBlock);
  // 바닥에 부착된 레버 방향을 명시해 뒤집혀 설치되지 않게 한다.
  try {
    dimension.getBlock({x:710,y:roomFloorY+1,z:700}).setPermutation(
      BlockPermutation.resolve("minecraft:lever", {
        lever_direction: "up_north_south",
        open_bit: false
      })
    );
  } catch (error) {
    console.warn("[VolcanoStructure] 레버 방향 설정 실패: " + error);
    put(710,roomFloorY+1,700,"minecraft:lever");
  }

  // 자석석방도 같은 은은한 조명으로 밝힌다. 중앙 자석석과 출입 동선은 비워 둔다.
  for (const [x, z] of [[714,697],[720,697],[714,703],[720,703]])
    put(x, roomFloorY + 1, z, "minecraft:soul_torch");

  // D. 자석석방: 용암통로방 오른쪽에 같은 높이로 연결한다.
  for(let x=magnetRoom.minX;x<=magnetRoom.maxX;x++)for(let z=magnetRoom.minZ;z<=magnetRoom.maxZ;z++){
    const edge=x===magnetRoom.minX||x===magnetRoom.maxX||z===magnetRoom.minZ||z===magnetRoom.maxZ;
    put(x,roomFloorY,z,"minecraft:polished_blackstone_bricks");
    put(x,roomCeilingY,z,"minecraft:polished_blackstone_bricks");
    for(let y=roomFloorY+1;y<roomCeilingY;y++)put(x,y,z,edge?"minecraft:polished_blackstone_bricks":"minecraft:air");
    if(count%200===0)yield;
  }
  // 두 방 사이 레버식 문.
  for(let x=712;x<=713;x++)for(let z=699;z<=701;z++)
    for(let y=VOLCANO_ROOM_DOOR.y;y<VOLCANO_ROOM_DOOR.y+VOLCANO_ROOM_DOOR.height;y++)
      put(x,y,z,"minecraft:polished_blackstone_bricks");
  // 자석석방의 작동용 자석석. 대장장이 Lv.25 이상은 강화방으로 이동한다.
  put(VOLCANO_FORGE_ENTRY_LODESTONE.x,VOLCANO_FORGE_ENTRY_LODESTONE.y,VOLCANO_FORGE_ENTRY_LODESTONE.z,"minecraft:lodestone");

  console.warn("[VolcanoStructure] 중앙 용암통로·용암통로방·자석석방·하부 강화방 재건 완료");
  generateVolcanoAutoDoor(dimension);
  startVolcanoAutoDoorController(dimension);
  console.warn("[VolcanoStructure] 신전은 기존 배치를 유지했습니다.");

}
// ========================================
// 화산 자동문 생성
// ========================================

