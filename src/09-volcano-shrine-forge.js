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
  // 용암통로방과 자석석방 사이의 자동문
  x: 728,
  z: 700,
  y: BLACKSMITH_FORGE.floorY + 1,
  width: 4,
  height: 4,
  closedBlock: "minecraft:polished_blackstone_bricks",
  openBlock: "minecraft:air",
  open: false,
  activated: false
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
  const put = (x, y, z, type) => {
    try {
      const block = dimension.getBlock({ x, y, z });
      if (block) block.setType(type);
    } catch (error) {
      // 청크/높이 접근 실패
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
  // 5. 신전 중앙 용암 우물과 지하 강화방 통로
  // ========================================

  const shaftX = cx;
  const shaftZ = cz;

  const shaftBottom =
    BLACKSMITH_FORGE.floorY +
    BLACKSMITH_FORGE.interiorHeight + 1;

  // 중앙 우물의 바닥과 수직 통로
  // 7x7 외벽, 내부 5x5 통로
  for (let y = shaftBottom; y <= shrineY + 1; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {

        const wall =
          Math.abs(dx) === 3 ||
          Math.abs(dz) === 3;

        put(
          shaftX + dx,
          y,
          shaftZ + dz,
          wall
            ? "minecraft:polished_blackstone_bricks"
            : "minecraft:air"
        );

        count++;
        if (count % 200 === 0) yield;
      }
    }
  }

  // 우물 입구를 만들기 위해 신전 중앙 바닥 제거
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      put(cx + dx, shrineY, cz + dz, "minecraft:air");
    }
  }

  // 중앙 용암 우물
  // 중앙 통로는 비워 두고 주변을 용암으로 둘러싼다.
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {

      if (dx === 0 && dz === 0) continue;

      put(
        cx + dx,
        shrineY + 1,
        cz + dz,
        "minecraft:lava"
      );
    }
  }

  // 입구 아래쪽은 용암이 아닌 수직 통로로 연결
  put(cx, shrineY + 1, cz, "minecraft:air");

  // 통로 벽 장식
  for (let y = shaftBottom; y <= shrineY; y += 4) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dx) === 2 || Math.abs(dz) === 2) {
          put(
            cx + dx,
            y,
            cz + dz,
            "minecraft:chiseled_polished_blackstone"
          );
        }
      }
    }
  }

  // 용암 통로 내부를 실제 용암으로 채운다.
  // 강화방 천장(Y=217)은 막고, 그 바로 위(Y=218)에 하단 활성화 장치를 둔다.
  for (let y = shaftBottom + 2; y <= shrineY - 1; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        put(cx + dx, y, cz + dz, "minecraft:lava");
        if (count % 200 === 0) yield;
      }
    }
  }

        // ========================================
        // 6. 15x15 지하 전용 강화방
        // ========================================

        const min = -Math.floor(BLACKSMITH_FORGE.interiorWidth / 2);
        const max = Math.floor(BLACKSMITH_FORGE.interiorWidth / 2);

        const floorY = BLACKSMITH_FORGE.floorY;
        const ceilingY = floorY + BLACKSMITH_FORGE.interiorHeight + 1;

    for (let dx = min - 1; dx <= max + 1; dx++) {
        for (let dz = min - 1; dz <= max + 1; dz++) {

        const boundary =
        dx === min - 1 ||
        dx === max + 1 ||
        dz === min - 1 ||
        dz === max + 1;

        put(
        cx + dx,
        floorY,
        cz + dz,
        boundary
        ? "minecraft:bedrock"
        : "minecraft:polished_blackstone_bricks"
        );

        put(
            cx + dx,
            ceilingY,
            cz + dz,
            boundary
        ? "minecraft:bedrock"
        : "minecraft:polished_blackstone_bricks"
    );

    if (count % 200 === 0) yield;
  }
}

// 내부 공간과 외벽
for (let y = floorY + 1; y < ceilingY; y++) {
  for (let dx = min - 1; dx <= max + 1; dx++) {
    for (let dz = min - 1; dz <= max + 1; dz++) {

      const boundary =
        dx === min - 1 ||
        dx === max + 1 ||
        dz === min - 1 ||
        dz === max + 1;

      put(
        cx + dx,
        y,
        cz + dz,
        boundary
          ? "minecraft:bedrock"
          : "minecraft:air"
      );

      if (count % 200 === 0) yield;
    }
  }
}

// 중앙 특수 강화 장치
put(cx, floorY + 1, cz, "minecraft:lodestone");
put(cx, floorY + 2, cz, "minecraft:smithing_table");

// 강화 장치 주변 장식
for (const [dx, dz] of [[-2,0],[2,0],[0,-2],[0,2]]) {
  put(cx + dx, floorY + 1, cz + dz, "minecraft:crying_obsidian");
  put(cx + dx, floorY + 2, cz + dz, "minecraft:magma_block");
}

// 네 모서리 장식과 조명
for (const [dx, dz] of [[-5,-5],[-5,5],[5,-5],[5,5]]) {
  put(cx + dx, floorY + 1, cz + dz, "minecraft:chiseled_polished_blackstone");
  put(cx + dx, floorY + 2, cz + dz, "minecraft:soul_lantern");
}

// 내부 기둥
for (const dx of [-6, 6]) {
  for (const dz of [-6, 6]) {
    for (let y = floorY + 1; y <= floorY + 7; y++) {
      put(cx + dx, y, cz + dz, "minecraft:polished_blackstone_bricks");
    }
  }
}
// ========================================
// 7. 강화방 동쪽 출입구
// ========================================

const forgeDoorX = cx + Math.floor(BLACKSMITH_FORGE.interiorWidth / 2) + 1;

for (let y = floorY + 1; y <= floorY + 4; y++) {
  for (let dz = -1; dz <= 1; dz++) {
    put(
      forgeDoorX,
      y,
      cz + dz,
      "minecraft:air"
    );
  }
}

// ========================================
// 8. 자석석 방 서쪽 출입구
// ========================================

const lodestoneRoom = VOLCANO_FORGE_AREA.lodestoneRoom;

for (let y = floorY + 1; y <= floorY + 4; y++) {
  for (let z = lodestoneRoom.minZ + 3; z <= lodestoneRoom.maxZ - 3; z++) {
    put(
      lodestoneRoom.minX,
      y,
      z,
      "minecraft:air"
    );
  }
}
  // 강화방 내부 조명 강화
  // 천장에 밝은 조명을 넓게 분산 배치
  for (let dx = -6; dx <= 6; dx += 8) {
    for (let dz = -6; dz <= 6; dz += 8) {
      if (dx === 0 && dz === 0) continue;

      put(
        cx + dx,
        ceilingY - 1,
        cz + dz,
        "minecraft:sea_lantern"
      );

      if (count % 200 === 0) yield;
    }
  }
  
  // ========================================
  // 9. 용암통로방 + 자석석방 수평 배치
  // 용암통로방은 수직 용암통로 바로 아래이며, 첫 번째 자동문은 두지 않는다.
  // 용암은 방 바닥의 깊이 1블록 우물에 담기고 주변은 보행 공간으로 유지한다.
  // 두 번째 자동문만 용암통로방과 자석석방 사이에 설치한다.
  // ========================================

  const accessFloorY = BLACKSMITH_FORGE.floorY;
  const accessCeilingY = accessFloorY + BLACKSMITH_FORGE.interiorHeight + 1;
  const lavaRoom = VOLCANO_FORGE_AREA.lavaRoom;
  const magnet = VOLCANO_FORGE_AREA.lodestoneRoom;
  const wellX = VOLCANO_AUTO_DOOR.x - 5;
  const wellZ = VOLCANO_AUTO_DOOR.z;

  // 이전에 잘못 배치했던 방/통로를 비운다. 강화방 좌표는 건드리지 않는다.
  for (let x = 709; x <= 738; x++) {
    for (let z = 694; z <= 706; z++) {
      for (let y = accessFloorY + 1; y <= accessCeilingY; y++) {
        put(x, y, z, "minecraft:air");
      }
    }
  }

  // 용암통로방: 바닥과 천장, 외벽을 만든다.
  for (let x = lavaRoom.minX; x <= lavaRoom.maxX; x++) {
    for (let z = lavaRoom.minZ; z <= lavaRoom.maxZ; z++) {
      const boundary = x === lavaRoom.minX || x === lavaRoom.maxX ||
        z === lavaRoom.minZ || z === lavaRoom.maxZ;
      put(x, accessFloorY, z, "minecraft:polished_blackstone_bricks");
      put(x, accessCeilingY, z, "minecraft:polished_blackstone_bricks");
      for (let y = accessFloorY + 1; y < accessCeilingY; y++) {
        put(x, y, z, boundary ? "minecraft:polished_blackstone_bricks" : "minecraft:air");
      }
    }
    if (count % 200 === 0) yield;
  }

  // 용암 우물: 3x3, 깊이 1블록. 가장자리와 주변 바닥은 걸을 수 있게 남긴다.
  // 우물 바닥은 Y=201, 용암은 Y=202 한 칸에만 고이도록 한다.
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      put(wellX + dx, accessFloorY - 1, wellZ + dz, "minecraft:polished_blackstone");
      put(wellX + dx, accessFloorY, wellZ + dz, "minecraft:lava");
    }
  }

  // 우물 둘레의 발 디딜 공간은 일반 바닥으로 유지하고, 우물 테두리를 표시한다.
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) === 2 || Math.abs(dz) === 2) {
        put(wellX + dx, accessFloorY, wellZ + dz, "minecraft:chiseled_polished_blackstone");
      }
    }
  }

  // 수직 용암통로: 방 천장을 관통해 우물 중앙으로 내려온다.
  // 측면은 기반암으로 막되 하단은 열어 우물에 용암이 떨어지게 한다.
  const lavaShaftX = wellX;
  const lavaShaftZ = wellZ;
  const lavaShaftBottom = accessFloorY;
  const lavaShaftTop = Math.min(shrineY - 5, 232);

  for (let x = lavaShaftX - 2; x <= lavaShaftX + 2; x++) {
    for (let z = lavaShaftZ - 2; z <= lavaShaftZ + 2; z++) {
      const wall = Math.abs(x - lavaShaftX) === 2 || Math.abs(z - lavaShaftZ) === 2;
      for (let y = lavaShaftBottom + 1; y <= lavaShaftTop; y++) {
        put(x, y, z, wall ? "minecraft:bedrock" : "minecraft:lava");
        if (count % 200 === 0) yield;
      }
    }
  }

  // 자석석방: 용암통로방과 같은 높이에서 오른쪽으로 수평 배치.
  for (let x = magnet.minX; x <= magnet.maxX; x++) {
    for (let z = magnet.minZ; z <= magnet.maxZ; z++) {
      const boundary = x === magnet.minX || x === magnet.maxX ||
        z === magnet.minZ || z === magnet.maxZ;
      put(x, accessFloorY, z, "minecraft:polished_blackstone_bricks");
      put(x, accessCeilingY, z, "minecraft:polished_blackstone_bricks");
      for (let y = accessFloorY + 1; y < accessCeilingY; y++) {
        const doorway = x === magnet.minX && z >= 699 && z <= 702 && y <= accessFloorY + 4;
        put(x, y, z, doorway ? "minecraft:air" :
          boundary ? "minecraft:polished_blackstone_bricks" : "minecraft:air");
      }
    }
    if (count % 200 === 0) yield;
  }

  // 두 방이 맞닿은 벽에 두 번째 자동문을 설치한다.
  for (let x = 727; x <= 728; x++) {
    for (let z = 698; z <= 702; z++) {
      put(x, accessFloorY, z, "minecraft:polished_blackstone_bricks");
      put(x, accessCeilingY, z, "minecraft:polished_blackstone_bricks");
      for (let y = accessFloorY + 1; y < accessCeilingY; y++) {
        const passage = z >= 699 && z <= 702 && y <= accessFloorY + 4;
        const sideWall = z === 698 || z === 702;
        put(x, y, z, passage ? "minecraft:air" :
          sideWall ? "minecraft:polished_blackstone_bricks" : "minecraft:air");
      }
    }
  }

  // 이전 버전에서 자석석방 위에 남긴 굴뚝·연통 잔재를 제거한다.
  // 방 천장 위는 화산 암반으로 완전히 메워 굴뚝이나 빈 수직 통로가 남지 않게 한다.
  for (let x = magnet.minX; x <= magnet.maxX; x++) {
    for (let z = magnet.minZ; z <= magnet.maxZ; z++) {
      for (let y = accessCeilingY + 1; y <= Math.min(shrineY - 1, 240); y++) {
        put(x, y, z, "minecraft:basalt");
        if (count % 200 === 0) yield;
      }
    }
  }

  // 자석석은 방 안에 설치한다. Lv.25 이상 대장장이만 활성화할 수 있다.
  put(732, accessFloorY + 1, 700, "minecraft:lodestone");
  for (const [dx, dy, dz] of [[1,0,0],[1,1,0],[1,2,0],[0,1,1],[0,2,1]]) {
    put(732 + dx, accessFloorY + 1 + dy, 700 + dz, "minecraft:air");
  }

  console.warn("[BlacksmithForge] 용암통로방 옆에 밀착된 자석석방·자동문·밀폐 용암 통로 생성 완료");
  // 자동문 생성 및 감지 시작
  generateVolcanoAutoDoor(dimension);
  startVolcanoAutoDoorController(dimension);
  console.warn("[VolcanoStructure] 공중 신전 및 전용 강화방 생성 완료");

}
// ========================================
// 화산 자동문 생성
// ========================================

