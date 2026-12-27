const BLACKSMITH_FORGE = {
  x: 700,
  z: 700,
  floorY: 202,
  interiorWidth: 13,
  interiorHeight: 14
};
// ========================================
// 화산 강화 구역 전체 배치
// ========================================

const VOLCANO_FORGE_AREA = {
  floorY: BLACKSMITH_FORGE.floorY,

  // 용암통로 바로 아래의 용암통로방
  lavaRoom: {
    minX: 718, maxX: 727,
    minZ: 695, maxZ: 705
  },

  // 용암통로방 오른쪽의 자석석방
  lodestoneRoom: {
    minX: 728, maxX: 736,
    minZ: 696, maxZ: 704
  },

  // 용암통로방과 자석석방 사이의 두 번째 자동문
  doorRoom: {
    minX: 727, maxX: 728,
    minZ: 696, maxZ: 704
  },

  // 용암통로는 용암통로방의 우물 중앙으로 수직 하강
  lavaCorridor: {
    minX: 721, maxX: 725,
    minZ: 698, maxZ: 702,
    minY: 203, maxY: 232
  }
};

// ========================================
// 10. 화산 자동문 설정
// ========================================

const VOLCANO_AUTO_DOOR = {
  // 용암통로방 천장 겸 용암통로 바닥인 수평 자동 해치
  x: 723,
  z: 700,
  y: BLACKSMITH_FORGE.floorY + BLACKSMITH_FORGE.interiorHeight + 1,
  width: 3,
  height: 1,
  closedBlock: "minecraft:polished_blackstone_bricks",
  openBlock: "minecraft:air",
  open: false,
  activated: false
};

const VOLCANO_ROOM_DOOR = {
  x: 727,
  y: BLACKSMITH_FORGE.floorY + 1,
  z: 700,
  height: 4,
  open: false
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

  const shrineY = VOLCANO.baseY + VOLCANO.height - 7; // Y=237, 용암 호수(Y=236) 바로 위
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

  // 부서진 공중 잔해 장식
  for (const [dx, dy, dz] of [
    [-20,2,-8],[-19,1,-7],[19,3,9],[20,2,10],[-8,4,19],[-7,3,20],[9,2,-20],[10,1,-19]
  ]) put(cx + dx, shrineY + dy, cz + dz, "minecraft:polished_blackstone_bricks");

  // 3. 중앙 제단: 11x11 테두리와 용암 잠수 지점
  for (let dx = -5; dx <= 5; dx++) {
    for (let dz = -5; dz <= 5; dz++) {
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== 5) continue;
      put(cx + dx, shrineY + 1, cz + dz, "minecraft:chiseled_polished_blackstone");
      if (count % 200 === 0) yield;
    }
  }
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) === 2 || Math.abs(dz) === 2) {
        put(cx + dx, shrineY + 1, cz + dz, "minecraft:polished_blackstone_bricks");
      }
    }
  }
  put(cx, shrineY + 1, cz, "minecraft:lava");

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

  const roomFloorY = BLACKSMITH_FORGE.floorY;
  const roomCeilingY = roomFloorY + BLACKSMITH_FORGE.interiorHeight + 1;
  const lavaRoom = VOLCANO_FORGE_AREA.lavaRoom;
  const magnetRoom = VOLCANO_FORGE_AREA.lodestoneRoom;
  const hatchX = VOLCANO_AUTO_DOOR.x;
  const hatchZ = VOLCANO_AUTO_DOOR.z;

  console.warn("[VolcanoStructure] 지하 강화 구역 v2 재건 시작");

  // 예전 방·굴뚝·중복 통로를 먼저 비운다. 신전 바닥과 연결 다리는 보존한다.
  for (let x = 718; x <= 736; x++) {
    for (let z = 695; z <= 705; z++) {
      for (let y = roomFloorY; y <= shrineY - 1; y++) {
        put(x, y, z, "minecraft:air");
        if (count % 200 === 0) yield;
      }
    }
  }

  // A. 대장장이 전용 강화방: 기존 중심 좌표와 높이를 유지한다.
  const forgeMinX = BLACKSMITH_FORGE.x - 7;
  const forgeMaxX = BLACKSMITH_FORGE.x + 7;
  const forgeMinZ = BLACKSMITH_FORGE.z - 7;
  const forgeMaxZ = BLACKSMITH_FORGE.z + 7;

  for (let x = forgeMinX; x <= forgeMaxX; x++) {
    for (let z = forgeMinZ; z <= forgeMaxZ; z++) {
      const edge = x === forgeMinX || x === forgeMaxX || z === forgeMinZ || z === forgeMaxZ;
      put(x, roomFloorY, z, edge ? "minecraft:polished_blackstone" : "minecraft:polished_blackstone_bricks");
      put(x, roomCeilingY, z, edge ? "minecraft:chiseled_polished_blackstone" : "minecraft:polished_blackstone_bricks");
      for (let y = roomFloorY + 1; y < roomCeilingY; y++) {
        const wall = edge;
        put(x, y, z, wall ? (y % 4 === 0 ? "minecraft:polished_basalt" : "minecraft:polished_blackstone_bricks") : "minecraft:air");
        if (count % 200 === 0) yield;
      }
    }
  }

  // 강화방 입구는 동쪽 벽에 두고, 문틀을 두껍게 만든다.
  for (let y = roomFloorY + 1; y <= roomFloorY + 4; y++) {
    for (let z = BLACKSMITH_FORGE.z - 1; z <= BLACKSMITH_FORGE.z + 1; z++) {
      put(forgeMaxX, y, z, "minecraft:air");
    }
  }
  for (const z of [BLACKSMITH_FORGE.z - 2, BLACKSMITH_FORGE.z + 2]) {
    for (let y = roomFloorY + 1; y <= roomFloorY + 5; y++) {
      put(forgeMaxX, y, z, "minecraft:chiseled_polished_blackstone");
    }
  }

  // 중앙 특수 강화 작업대와 대장장이 작업 구역.
  put(BLACKSMITH_FORGE.x, roomFloorY + 1, BLACKSMITH_FORGE.z, "minecraft:lodestone");
  put(BLACKSMITH_FORGE.x, roomFloorY + 2, BLACKSMITH_FORGE.z, "minecraft:smithing_table");
  for (const [dx, dz, id] of [
    [-4,-4,"minecraft:anvil"],[4,-4,"minecraft:grindstone"],
    [-4,4,"minecraft:blast_furnace"],[4,4,"minecraft:smithing_table"],
    [-5,0,"minecraft:chest"],[5,0,"minecraft:barrel"]
  ]) put(BLACKSMITH_FORGE.x + dx, roomFloorY + 1, BLACKSMITH_FORGE.z + dz, id);

  // 용암은 벽 뒤의 좁은 내화 유리 수로에만 배치한다.
  for (let y = roomFloorY + 2; y <= roomFloorY + 7; y++) {
    put(BLACKSMITH_FORGE.x - 6, y, BLACKSMITH_FORGE.z - 3, "minecraft:lava");
    put(BLACKSMITH_FORGE.x - 5, y, BLACKSMITH_FORGE.z - 3, "minecraft:glass");
    put(BLACKSMITH_FORGE.x + 6, y, BLACKSMITH_FORGE.z + 3, "minecraft:lava");
    put(BLACKSMITH_FORGE.x + 5, y, BLACKSMITH_FORGE.z + 3, "minecraft:glass");
    if (count % 200 === 0) yield;
  }

  // 네 모서리 기둥, 구리 장식띠와 충분한 조명.
  for (const [dx, dz] of [[-6,-6],[-6,6],[6,-6],[6,6]]) {
    for (let y = roomFloorY + 1; y <= roomFloorY + 10; y++) {
      put(BLACKSMITH_FORGE.x + dx, y, BLACKSMITH_FORGE.z + dz,
        y % 4 === 0 ? "minecraft:chiseled_polished_blackstone" : "minecraft:polished_basalt");
    }
    put(BLACKSMITH_FORGE.x + dx, roomFloorY + 11, BLACKSMITH_FORGE.z + dz, "minecraft:soul_lantern");
  }
  for (let x = forgeMinX + 2; x <= forgeMaxX - 2; x += 4) {
    for (let z = forgeMinZ + 2; z <= forgeMaxZ - 2; z += 4) {
      put(x, roomCeilingY - 1, z, "minecraft:sea_lantern");
    }
  }

  // B. 용암통로방: 강화방과 분리된 별도 방. 해치가 방의 천장이다.
  for (let x = lavaRoom.minX; x <= lavaRoom.maxX; x++) {
    for (let z = lavaRoom.minZ; z <= lavaRoom.maxZ; z++) {
      const edge = x === lavaRoom.minX || x === lavaRoom.maxX ||
        z === lavaRoom.minZ || z === lavaRoom.maxZ;
      put(x, roomFloorY, z, "minecraft:polished_blackstone_bricks");
      put(x, roomCeilingY, z, "minecraft:polished_blackstone_bricks");
      for (let y = roomFloorY + 1; y < roomCeilingY; y++) {
        put(x, y, z, edge ? "minecraft:polished_basalt" : "minecraft:air");
      }
      if (count % 200 === 0) yield;
    }
  }

  // 해치 자리는 비워 두었다가 자동문 시스템이 닫힌 상태로 설치한다.
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      put(hatchX + dx, roomCeilingY, hatchZ + dz, VOLCANO_AUTO_DOOR.closedBlock);
    }
  }

  // C. 수직 용암통로: 한쪽에는 흐르는 용암, 중앙에는 유리 차단벽,
  // 반대쪽에는 2블록 폭의 안전한 이동 공간을 둔다.
  const shaftTop = shrineY - 1;
  for (let x = hatchX - 2; x <= hatchX + 2; x++) {
    for (let z = hatchZ - 2; z <= hatchZ + 2; z++) {
      const outer = Math.abs(x - hatchX) === 2 || Math.abs(z - hatchZ) === 2;
      for (let y = roomCeilingY + 1; y <= shaftTop; y++) {
        let type = outer ? "minecraft:polished_blackstone_bricks" : "minecraft:air";
        if (x === hatchX - 1 && Math.abs(z - hatchZ) <= 1) type = "minecraft:lava";
        if (x === hatchX && Math.abs(z - hatchZ) <= 1) type = "minecraft:glass";
        if (x === hatchX + 1 && z === hatchZ) type = "minecraft:scaffolding";
        if (x === hatchX + 1 && z === hatchZ - 1) type = "minecraft:chain";
        if (x === hatchX + 1 && z === hatchZ + 1) type = "minecraft:chain";
        put(x, y, z, type);
        if (count % 200 === 0) yield;
      }
    }
  }

  // 신전으로 이어지는 다리 중앙에 수직 통로 입구를 뚫고, 테두리를 난간으로 보강한다.
  for (let x = hatchX - 1; x <= hatchX + 1; x++) {
    for (let z = hatchZ - 1; z <= hatchZ + 1; z++) put(x, shrineY, z, "minecraft:air");
  }
  for (let z = hatchZ - 1; z <= hatchZ + 1; z++) {
    put(hatchX - 2, shrineY + 1, z, "minecraft:polished_blackstone_wall");
    put(hatchX + 2, shrineY + 1, z, "minecraft:polished_blackstone_wall");
  }
  for (let x = hatchX - 1; x <= hatchX + 1; x++) {
    put(x, shrineY + 1, hatchZ - 2, "minecraft:polished_blackstone_wall");
    put(x, shrineY + 1, hatchZ + 2, "minecraft:polished_blackstone_wall");
  }

  // 용암통로방 내부 레버. 레버로 자석석방의 두 번째 문을 제어한다.
  put(719, roomFloorY + 1, 700, "minecraft:lever");
  put(719, roomFloorY + 2, 700, "minecraft:chiseled_polished_blackstone");
  for (const [x,z] of [[720,697],[720,703],[725,697],[725,703]]) {
    put(x, roomFloorY + 1, z, "minecraft:lantern");
    put(x, roomFloorY + 2, z, "minecraft:chain");
  }

  // D. 자석석방: 용암통로방 오른쪽, 같은 높이로 연결.
  for (let x = magnetRoom.minX; x <= magnetRoom.maxX; x++) {
    for (let z = magnetRoom.minZ; z <= magnetRoom.maxZ; z++) {
      const edge = x === magnetRoom.minX || x === magnetRoom.maxX ||
        z === magnetRoom.minZ || z === magnetRoom.maxZ;
      put(x, roomFloorY, z, "minecraft:polished_blackstone_bricks");
      put(x, roomCeilingY, z, "minecraft:polished_blackstone_bricks");
      for (let y = roomFloorY + 1; y < roomCeilingY; y++) {
        put(x, y, z, edge ? "minecraft:polished_blackstone_bricks" : "minecraft:air");
      }
      if (count % 200 === 0) yield;
    }
  }

  // 두 방 사이의 3x4 자동문 자리.
  for (let x = 727; x <= 728; x++) {
    for (let z = 699; z <= 701; z++) {
      for (let y = roomFloorY + 1; y <= roomFloorY + VOLCANO_ROOM_DOOR.height; y++) {
        put(x, y, z, "minecraft:polished_blackstone_bricks");
      }
    }
  }

  // 자석석 제단과 접근 공간. Lv.25 대장장이가 작동시킨다.
  put(732, roomFloorY + 1, 700, "minecraft:lodestone");
  for (const [dx,dz] of [[-2,-2],[-2,2],[2,-2],[2,2]]) {
    put(732 + dx, roomFloorY + 1, 700 + dz, "minecraft:chiseled_polished_blackstone");
    put(732 + dx, roomFloorY + 2, 700 + dz, "minecraft:soul_lantern");
  }
  put(732, roomFloorY + 2, 700, "minecraft:chain");
  put(732, roomFloorY + 3, 700, "minecraft:sea_lantern");

  // 이전 버전의 자석석방 위 굴뚝 잔재를 제거한다.
  for (let x = magnetRoom.minX; x <= magnetRoom.maxX; x++) {
    for (let z = magnetRoom.minZ; z <= magnetRoom.maxZ; z++) {
      for (let y = roomCeilingY + 1; y <= shaftTop; y++) {
        // 수직 통로 구간은 위에서 만든 통로를 제외하고 비워 둔다.
        if (x >= hatchX - 2 && x <= hatchX + 2 && z >= hatchZ - 2 && z <= hatchZ + 2) continue;
        put(x, y, z, "minecraft:air");
      }
    }
  }

  console.warn("[VolcanoStructure] 강화방·용암통로방·수직 용암통로·자석석방 재건 완료");
  generateVolcanoAutoDoor(dimension);
  startVolcanoAutoDoorController(dimension);
  console.warn("[VolcanoStructure] 신전은 기존 배치를 유지했습니다.");

}
// ========================================
// 화산 자동문 생성
// ========================================

