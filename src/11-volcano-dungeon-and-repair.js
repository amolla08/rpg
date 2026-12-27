let VOLCANO_REPAIR_COMPLETE = false;

const VOLCANO_DUNGEON = {
  x: 700,
  y: 38,
  z: 700,
  width: 111,
  height: 97,
  depth: 111
};

function* generateVolcanoInteriorDungeon(dimension) {
  const d = VOLCANO_DUNGEON;
  const minX = d.x - Math.floor(d.width / 2);
  const maxX = minX + d.width - 1;
  const minZ = d.z - Math.floor(d.depth / 2);
  const maxZ = minZ + d.depth - 1;
  const minY = d.y;
  const maxY = minY + d.height - 1;

  const brick = "minecraft:polished_blackstone_bricks";
  const cracked = "minecraft:cracked_polished_blackstone_bricks";
  const blackstone = "minecraft:polished_blackstone";
  const basalt = "minecraft:polished_basalt";
  const chiseled = "minecraft:chiseled_polished_blackstone";
  const air = "minecraft:air";
  let count = 0;
  let skipped = 0;

  const put = (x, y, z, type) => {
    try {
      const block = dimension.getBlock({ x, y, z });
      if (!block) { skipped++; return; }
      block.setType(type);
    } catch { skipped++; }
    count++;
  };

  const checkpoint = function* () {
    if (count > 0 && count % 200 === 0) yield;
  };

  console.warn("[VolcanoDungeon] 111×91×111 고대 신전 던전 생성 시작");

  // 1. 외벽과 내부 공간 확보. 외부 지형과 던전 내부가 섞이지 않도록 내부를 비운다.
  for (let x = minX; x <= maxX; x++) {
    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        const shell = x === minX || x === maxX || y === minY || y === maxY || z === minZ || z === maxZ;
        if (shell) {
          const edgePattern = ((x + z + y) % 13 === 0);
          put(x, y, z, edgePattern ? cracked : brick);
        } else {
          put(x, y, z, air);
        }
        if (count % 200 === 0) yield;
      }
    }
  }

  
  // ========================================
  // 2. 층별 바닥 및 북쪽 계단 매립 공간
  // ========================================

  const floorLevels = [
    minY + 18,
    minY + 46,
    minY + 74
  ];

  // 입구 반대편인 북쪽 끝
  const stairCenterX = d.x;
  const stairCenterZ = minZ + 8;

  for (let floorIndex = 0; floorIndex < floorLevels.length; floorIndex++) {
    const floorY = floorLevels[floorIndex];

    for (let x = minX + 1; x < maxX; x++) {
      for (let z = minZ + 1; z < maxZ; z++) {
        const dx = x - stairCenterX;
        const dz = z - stairCenterZ;

        // 북쪽 계단 구멍 확보
        if (dx * dx + dz * dz <= 10 * 10) continue;

        const border =
          Math.abs(x - d.x) >= 52 ||
          Math.abs(z - d.z) >= 52;

        const pattern =
          (Math.abs(x - d.x) +
           Math.abs(z - d.z) +
           floorIndex * 3) % 11 === 0;

        put(
          x,
          floorY,
          z,
          border
            ? cracked
            : pattern
              ? blackstone
              : brick
        );

        if (count % 200 === 0) yield;
      }
    }
  }

  // 북쪽 벽을 두껍게 만들어 계단을 절반 매립
  for (let x = stairCenterX - 11; x <= stairCenterX + 11; x++) {
    for (let z = minZ; z <= minZ + 8; z++) {
      for (let y = minY + 1; y <= maxY - 1; y++) {
        put(
          x,
          y,
          z,
          "minecraft:polished_blackstone_bricks"
        );

        if (count % 200 === 0) yield;
      }
    }
  }


  // 3. 중앙 홀을 둘러싼 수직 기둥과 각 층의 조명
  for (const dx of [-22, -12, 12, 22]) {
    for (const dz of [-22, 22]) {
      for (let y = minY + 2; y <= maxY - 2; y++) {
        put(d.x + dx, y, d.z + dz, y % 6 === 0 ? chiseled : basalt);
        if (count % 200 === 0) yield;
      }
      put(d.x + dx, maxY - 1, d.z + dz, "minecraft:soul_lantern");
    }
  }

  
  // ========================================
  // 4. 북쪽 벽 매립형 대형 나선 계단
  // ========================================

  console.warn("[VolcanoDungeon] 벽 매립형 나선 계단 생성");

  const stairSteps = 216;
  const stairTurns = 3.5;
  const stairRadius = 7.5;

  for (let step = 0; step < stairSteps; step++) {
    const progress = step / stairSteps;

    const y =
      minY + 6 + Math.floor(step / 3);

    const angle =
      progress * Math.PI * 2 * stairTurns;

    const centerX =
      stairCenterX + Math.cos(angle) * stairRadius;

    const centerZ =
      stairCenterZ + Math.sin(angle) * stairRadius;

    // 계단 발판: 항상 정확히 5블록
        for (let width = -2; width <= 2; width++) {
     const x = Math.floor(
    centerX - Math.sin(angle) * width
     );

     const z = Math.floor(
     centerZ + Math.cos(angle) * width
        );

        put(
        x,
        y,
        z,
        "minecraft:polished_blackstone_bricks"
        );

        // 머리 위 이동 공간
         put(x, y + 1, z, air);
          put(x, y + 2, z, air);
          put(x, y+3, z, air);
    }

    // 바깥쪽 난간
    const outerX = Math.floor(
      stairCenterX + Math.cos(angle) * 10
    );

    const outerZ = Math.floor(
      stairCenterZ + Math.sin(angle) * 10
    );

    put(
      outerX,
      y + 1,
      outerZ,
      "minecraft:polished_blackstone_brick_wall"
    );

    // 벽 안쪽 장식 기둥
    if (step % 18 === 0) {
      const wallX = Math.floor(
        stairCenterX + Math.cos(angle) * 4
      );

      const wallZ = Math.floor(
        stairCenterZ + Math.sin(angle) * 4
      );

      put(
        wallX,
        y + 1,
        wallZ,
        "minecraft:chiseled_polished_blackstone"
      );

      put(
        wallX,
        y + 2,
        wallZ,
        "minecraft:soul_lantern"
      );

      put(
        wallX,
        y + 3,
        wallZ,
        "minecraft:chain"
      );
    }

    if (count % 200 === 0) yield;
  }

  // 계단 상단과 하단 연결부 장식
  for (const y of [minY + 5, minY + 77]) {
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        const distance = Math.sqrt(dx * dx + dz * dz);

        if (distance < 9 || distance > 10) continue;

        put(
          stairCenterX + dx,
          y,
          stairCenterZ + dz,
          "minecraft:chiseled_polished_blackstone"
        );
      }
    }
  }

  console.warn("[VolcanoDungeon] 나선 계단 생성 완료");


  // 5. 1층 중앙 홀과 문양
  for (let dx = -20; dx <= 20; dx++) {
    for (let dz = -20; dz <= 20; dz++) {
      const distance = Math.sqrt(dx * dx + dz * dz);
      if (distance >= 17 && distance <= 19) {
        put(d.x + dx, minY + 1, d.z + dz, cracked);
      } else if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2) {
        put(d.x + dx, minY + 1, d.z + dz, blackstone);
      }
      if (count % 200 === 0) yield;
    }
  }

  // 6. 서쪽 고대 보관실 (1층)
  const storageMinX = d.x - 49, storageMaxX = d.x - 25;
  const storageMinZ = d.z - 17, storageMaxZ = d.z + 17;
  for (let x = storageMinX; x <= storageMaxX; x++) {
    for (let z = storageMinZ; z <= storageMaxZ; z++) {
      const wall = x === storageMinX || x === storageMaxX || z === storageMinZ || z === storageMaxZ;
      if (wall) {
        for (let y = minY + 2; y <= minY + 10; y++) {
          put(x, y, z, y % 4 === 0 ? cracked : brick);
          if (count % 200 === 0) yield;
        }
      }
      if ((x + z) % 9 === 0) put(x, minY + 1, z, blackstone);
    }
  }
  // 중앙 홀과 연결되는 보관실 출입구
  for (let y = minY + 2; y <= minY + 4; y++) {
    for (let z = d.z - 2; z <= d.z + 2; z++) put(storageMaxX, y, z, air);
  }
  for (const x of [d.x - 45, d.x - 37, d.x - 29]) {
    for (const z of [d.z - 12, d.z + 12]) {
      put(x, minY + 2, z, "minecraft:barrel");
      put(x, minY + 3, z, "minecraft:chain");
    }
  }

  // 7. 동쪽 용암 제련실 (1층, 용암 노출 없이 마그마 블록 장식)
  const forgeMinX = d.x + 25, forgeMaxX = d.x + 49;
  for (let x = forgeMinX; x <= forgeMaxX; x++) {
    for (let z = storageMinZ; z <= storageMaxZ; z++) {
      const wall = x === forgeMinX || x === forgeMaxX || z === storageMinZ || z === storageMaxZ;
      if (wall) {
        for (let y = minY + 2; y <= minY + 10; y++) {
          put(x, y, z, y % 4 === 0 ? chiseled : basalt);
          if (count % 200 === 0) yield;
        }
      }
    }
  }
  // 중앙 홀과 연결되는 제련실 출입구
  for (let y = minY + 2; y <= minY + 4; y++) {
    for (let z = d.z - 2; z <= d.z + 2; z++) put(forgeMinX, y, z, air);
  }
  for (let z = d.z - 12; z <= d.z + 12; z++) {
    put(d.x + 37, minY + 1, z, "minecraft:magma_block");
  }
  for (const [dx, dz] of [[30, -12], [30, 12], [44, -12], [44, 12]]) {
    put(d.x + dx, minY + 2, d.z + dz, "minecraft:blast_furnace");
    put(d.x + dx, minY + 3, d.z + dz, "minecraft:chain");
  }

 
  // ========================================
  // 8. 최상층 대형 용 보스 전투장
  // ========================================

  console.warn("[VolcanoDungeon] 대형 용 보스방 생성 시작");

  const bossFloorY = floorLevels[2];

  const bossMinX = d.x - 45;
  const bossMaxX = d.x + 45;
  const bossMinZ = d.z - 45;
  const bossMaxZ = d.z + 35;

  const bossCeilingY = Math.min(bossFloorY + 22, maxY - 1);

  // 71x71 보스방 바닥
  for (let x = bossMinX; x <= bossMaxX; x++) {
    for (let z = bossMinZ; z <= bossMaxZ; z++) {
      const edge =
        x === bossMinX ||
        x === bossMaxX ||
        z === bossMinZ ||
        z === bossMaxZ;

      const pattern =
        (x + z) % 9 === 0;

      put(
        x,
        bossFloorY,
        z,
        edge
          ? cracked
          : pattern
            ? blackstone
            : brick
      );

      if (count % 200 === 0) yield;
    }
  }

  // 외벽과 천장
  for (let y = bossFloorY + 1; y <= bossCeilingY; y++) {
    for (let x = bossMinX; x <= bossMaxX; x++) {
      for (let z = bossMinZ; z <= bossMaxZ; z++) {
        const wall =
          x === bossMinX ||
          x === bossMaxX ||
          z === bossMinZ ||
          z === bossMaxZ;

        const ceiling = y === bossCeilingY;

        if (wall || ceiling) {
          const material =
            y % 5 === 0
              ? chiseled
              : brick;

          put(x, y, z, material);
        } else {
          put(x, y, z, air);
        }

        if (count % 200 === 0) yield;
      }
    }
  }

  // 남쪽 입구 개방
  for (let x = d.x - 3; x <= d.x + 3; x++) {
    for (let y = bossFloorY + 1; y <= bossFloorY + 6; y++) {
      put(x, y, bossMaxZ, air);
    }
  }

  // 보스방 외곽의 거대한 장식 기둥
  for (const x of [bossMinX + 4, bossMaxX - 4]) {
    for (const z of [bossMinZ + 4, bossMaxZ - 4]) {
      for (let y = bossFloorY + 1; y <= bossFloorY + 22; y++) {
        put(
          x,
          y,
          z,
          y % 5 === 0 ? chiseled : basalt
        );

        if (count % 200 === 0) yield;
      }

      put(
        x,
        bossFloorY + 23,
        z,
        "minecraft:soul_lantern"
      );
    }
  }

  // 중앙의 고대 문양
  for (let dx = -20; dx <= 20; dx++) {
    for (let dz = -20; dz <= 20; dz++) {
      const distance = Math.sqrt(dx * dx + dz * dz);

      if (distance >= 17 && distance <= 19) {
        put(
          d.x + dx,
          bossFloorY + 1,
          d.z - 20 + dz,
          chiseled
        );
      }

      if (count % 200 === 0) yield;
    }
  }

  console.warn("[VolcanoDungeon] 대형 용 보스방 생성 완료");

  // 보스실 남쪽 벽 중앙 출입구
  for (let y = bossFloorY + 1; y <= bossFloorY + 5; y++) {
    for (let x = d.x - 2; x <= d.x + 2; x++) put(x, y, bossMinZ, air);
  }
  for (let dx = -14; dx <= 14; dx++) {
    for (let dz = -9; dz <= 9; dz++) {
      const distance = Math.sqrt(dx * dx + dz * dz);
      if (distance >= 12 && distance <= 14) {
        put(d.x + dx, bossFloorY + 1, d.z - 37 + dz, chiseled);
      }
    }
  }
  for (const dx of [-17, 17]) {
    for (const dz of [-44, -30]) {
      for (let y = bossFloorY + 2; y <= bossFloorY + 13; y++) {
        put(d.x + dx, y, d.z + dz, y % 4 === 0 ? chiseled : basalt);
        if (count % 200 === 0) yield;
      }
    }
  }
  put(d.x, bossFloorY + 1, d.z - 37, "minecraft:polished_blackstone_bricks");
  put(d.x, bossFloorY + 2, d.z - 37, "minecraft:crying_obsidian");

  // 9. 남쪽 5블록 폭 입구 통로
  const corridorY = minY;
  for (let z = d.z + 38; z <= maxZ; z++) {
    for (let dx = -2; dx <= 2; dx++) {
      put(d.x + dx, corridorY, z, brick);
      put(d.x + dx, corridorY + 5, z, brick);
      for (let y = corridorY + 1; y < corridorY + 5; y++) put(d.x + dx, y, z, air);
      if (count % 200 === 0) yield;
    }
  }
  // 남쪽 외벽 입구 개방
  for (let dx = -2; dx <= 2; dx++) {
    for (let y = minY + 1; y <= minY + 5; y++) put(d.x + dx, y, maxZ, air);
  }

  // 10. 상층 복도 기둥과 조명 장식
  for (const floorY of floorLevels) {
    for (const dx of [-42, 42]) {
      for (const dz of [-42, 0, 42]) {
        for (let y = floorY + 1; y <= floorY + 7; y++) {
          put(d.x + dx, y, d.z + dz, y % 3 === 0 ? chiseled : basalt);
          if (count % 200 === 0) yield;
        }
        put(d.x + dx, floorY + 8, d.z + dz, "minecraft:soul_lantern");
      }
    }
  }

  console.warn("[VolcanoDungeon] 생성 완료");
  console.warn(`[VolcanoDungeon] 처리 블록: ${count}`);
  console.warn(`[VolcanoDungeon] 접근 실패: ${skipped}`);
}


// ========================================
// 화산 보수 실행
// ========================================

let volcanoRepairStarted = false;

function startVolcanoRepair() {
  if (volcanoRepairStarted) return;
  if (world.getDynamicProperty("rpg_volcano_generated_v1") === true) {
    volcanoRepairStarted = true;
    VOLCANO_REPAIR_COMPLETE = true;
    console.warn("[VolcanoRepair] 저장된 생성 완료 상태 확인: 화산 재생성을 건너뜁니다.");
    if (typeof startTownGeneration === "function") system.runTimeout(() => startTownGeneration(), 40);
    return;
  }
  volcanoRepairStarted = true;
  console.warn("[VolcanoRepair] 화산 생성 및 보수 준비 시작");
  removeVolcanoChunks();
  system.runTimeout(() => {
    const ready = loadVolcanoChunks();
    if (!ready) {
      volcanoRepairStarted = false;
      console.warn("[VolcanoRepair] 청크 로더 설치가 확인되지 않아 생성 작업을 중단했습니다.");
      return;
    }
    system.runTimeout(() => {
      console.warn("[VolcanoRepair] 화산 생성 작업 시작");
      system.runJob(generateVolcano());
    }, 200);
  }, 40);
}
// ========================================
// 화산 생성 실행
// ========================================

system.runTimeout(() => {
  startVolcanoRepair();
}, 100);

// ========================================
// 화산 전용 청크 로더
// ========================================

function loadVolcanoChunks() {
  const dimension = world.getDimension("overworld");
  let ready = true;
  const ranges = [
    [464, 623, 464, 623], [624, 783, 464, 623], [784, 943, 464, 623],
    [464, 623, 624, 783], [624, 783, 624, 783], [784, 943, 624, 783],
    [464, 623, 784, 943], [624, 783, 784, 943], [784, 943, 784, 943]
  ];
  for (let i = 0; i < ranges.length; i++) {
    const [x1, x2, z1, z2] = ranges[i];
    try {
      const result = dimension.runCommand(`tickingarea add ${x1} -64 ${z1} ${x2} 319 ${z2} volcano_${i + 1} true`);
      console.warn(`[VolcanoLoader] ${i + 1}번 구역: successCount=${result?.successCount}, status=${result?.statusMessage}`);
      if (typeof result?.successCount === "number" && result.successCount < 1) ready = false;
    } catch (error) {
      ready = false;
      console.warn(`[VolcanoLoader] ${i + 1}번 구역 오류: ${error}`);
    }
  }
  try {
    const result = dimension.runCommand("tickingarea list");
    console.warn("[VolcanoLoader] 로더 목록: " + String(result?.statusMessage ?? "응답 메시지 없음"));
  } catch (error) {
    ready = false;
    console.warn("[VolcanoLoader] 목록 확인 실패: " + error);
  }
  return ready;
}

// ========================================
// 화산 청크 로더 반환
// ========================================

function removeVolcanoChunks() {
  const dimension = world.getDimension("overworld");

  for (let i = 1; i <= 9; i++) {
    try {
      dimension.runCommand(
        `tickingarea remove volcano_${i}`
      );
    } catch (error) {
      console.warn(`[VolcanoLoader] ${i}번 로더 반환 오류: ${error}`);
    }
  }

  console.warn("[VolcanoLoader] 화산 청크 로더 9개 반환 완료");
}

