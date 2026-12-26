const BLACKSMITH_FORGE = {
  x: 700,
  z: 700,
  floorY: 202,
  interiorWidth: 15,
  interiorHeight: 14
};
// ========================================
// 화산 강화 구역 전체 배치
// ========================================

const VOLCANO_FORGE_AREA = {
  floorY: BLACKSMITH_FORGE.floorY,

  // 자석석 방
  lodestoneRoom: {
    minX: 709,
    maxX: 717,
    minZ: 696,
    maxZ: 704
  },

  // 자동문 및 용암 차단 방
  doorRoom: {
    minX: 719,
    maxX: 727,
    minZ: 696,
    maxZ: 704
  },

  // 용암 통로
  lavaCorridor: {
    minX: 729,
    maxX: 737,
    minZ: 698,
    maxZ: 702
  }
};

// ========================================
// 10. 화산 자동문 설정
// ========================================

const VOLCANO_AUTO_DOOR = {
  x: 723,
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

// 용암 통로 최하단의 장치를 대장장이 Lv.25 이상만 활성화할 수 있다.
// 이벤트는 생성기 안이 아닌 최상위에서 한 번만 구독한다.
const BLACKSMITH_FORGE_ENTRY = {
  x: BLACKSMITH_FORGE.x + 6,
  y: BLACKSMITH_FORGE.floorY + BLACKSMITH_FORGE.interiorHeight + 2,
  z: BLACKSMITH_FORGE.z
};

world.afterEvents.playerInteractWithBlock.subscribe((event) => {
  const player = event.player;
  const block = event.block;
  if (!block || block.typeId !== "minecraft:lodestone") return;
  if (block.location.x !== BLACKSMITH_FORGE_ENTRY.x ||
      block.location.y !== BLACKSMITH_FORGE_ENTRY.y ||
      block.location.z !== BLACKSMITH_FORGE_ENTRY.z) return;

  if (getJob(player) !== "smith" || getJobLevel(player, "smith") < 25) {
    try { player.onScreenDisplay.setActionBar("§7아무 일도 일어나지 않았다."); } catch {}
    return;
  }

  try {
    player.teleport(
      { x: BLACKSMITH_FORGE.x + 6.5, y: BLACKSMITH_FORGE.floorY + 1, z: BLACKSMITH_FORGE.z + 6.5 },
      { dimension: world.getDimension("overworld") }
    );
  } catch (error) {
    console.warn(`[BlacksmithForge] 입장 이동 실패: ${error}`);
  }
});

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

        const min = -7;
        const max = 7;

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

const forgeDoorX = cx + 8;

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
  // 9. 용암 통로 측면 밀폐형 자석석 제어실
  // ========================================

  const controlX = 713;
  const controlZ = 700;

  // 7-1. 제어실 외벽과 내부 공간
  // 5x5 구조, 내부 3x3
  for (let y = shaftBottom + 1; y <= shaftBottom + 3; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const wall =
          Math.abs(dx) === 2 ||
          Math.abs(dz) === 2;

        put(
          controlX + dx,
          y,
          controlZ + dz,
          wall
            ? "minecraft:bedrock"
            : "minecraft:air"
        );

        if (count % 200 === 0) yield;
      }
    }
  }

  // 7-2. 제어실 바닥과 천장
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      put(
        controlX + dx,
        shaftBottom,
        controlZ + dz,
        "minecraft:polished_blackstone_bricks"
      );

      put(
        controlX + dx,
        shaftBottom + 4,
        controlZ + dz,
        "minecraft:bedrock"
      );
    }
  }

  // 7-4. 제어실 내부 발판
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      if (dx === 0 && dz === 1) continue;

      put(
        controlX + dx,
        shaftBottom,
        controlZ + dz,
        "minecraft:polished_blackstone_bricks"
      );
    }
  }

  // 7-5. 자석석 설치
  put(
    controlX,
    shaftBottom + 1,
    controlZ,
    "minecraft:lodestone"
  );

  // 자석석 앞의 상호작용 공간 확보
  put(controlX + 1, shaftBottom + 1, controlZ, "minecraft:air");
  put(controlX + 1, shaftBottom + 2, controlZ, "minecraft:air");
  put(controlX + 1, shaftBottom + 3, controlZ, "minecraft:air");

  console.warn("[BlacksmithForge] 측면 밀폐형 자석석 제어실 생성 완료");
  // 자동문 생성
  generateVolcanoAutoDoor(dimension);
  // 자동문 접근 및 통과 감지 시작
  startVolcanoAutoDoorController(dimension);
  console.warn("[VolcanoStructure] 공중 신전 및 전용 강화방 생성 완료");

}
// ========================================
// 화산 자동문 생성
// ========================================

