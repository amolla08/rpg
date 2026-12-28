// 거대 화산 생성 시스템
// ========================================

const VOLCANO = {
  x: 700,
  z: 700,
  baseY: -3,
  height: 180,
  baseRadius: 230,
  topRadius: 65,
  craterRadius: 45,
  craterDepth: 45
};

let volcanoStarted = false;


// ========================================
// 기존 화산 보수 시스템
// ========================================


function* generateVolcano() {
  const dimension = world.getDimension("overworld");

  const topY = VOLCANO.baseY + VOLCANO.height;

  let processed = 0;
  let skipped = 0;

  const airTypes = [
    "minecraft:air",
    "minecraft:cave_air",
    "minecraft:void_air"
  ];

  // 새 화산 외형 계산
  function getVolcanoRadius(y, angle) {
    const progress = Math.max(0, Math.min(
      1,
      (y - VOLCANO.baseY) / VOLCANO.height
    ));

    const baseRadius =
      VOLCANO.topRadius +
      (VOLCANO.baseRadius - VOLCANO.topRadius) *
      Math.pow(1 - progress, 0.78);

    const variation =
      Math.sin(angle * 3 + progress * 8) * 3 +
      Math.sin(angle * 7 - progress * 13) * 1.5;

    return baseRadius + variation;
  }

  function placeBlock(x, y, z, type) {
    try {
      const block = dimension.getBlock({ x, y, z });

      if (!block) {
        skipped++;
        return;
      }

      block.setType(type);
    } catch (error) {
      skipped++;
    }
  }

 
 
  // ========================================
  // 1. 화산 내부 전체 채우기
  // ========================================

  console.warn("[VolcanoRepair] 화산 내부 채우기 시작");

  for (
    let y = VOLCANO.baseY + 2;
    y < topY - 1;
    y++
  ) {
    const progress =
      (y - VOLCANO.baseY) / VOLCANO.height;

    const radius = Math.ceil(
      VOLCANO.topRadius +
      (VOLCANO.baseRadius - VOLCANO.topRadius) *
      Math.pow(1 - progress, 0.78) + 5
    );

    let material = "minecraft:basalt";

    if (progress < 0.25) {
      material = "minecraft:blackstone";
    } else if (progress > 0.8) {
      material = "minecraft:polished_basalt";
    }

    for (let dx = -radius; dx <= radius; dx++) {
      const maxDz = Math.floor(
        Math.sqrt(radius * radius - dx * dx)
      );

      for (let dz = -maxDz; dz <= maxDz; dz++) {
        const angle = Math.atan2(dz, dx);
        const distance = Math.sqrt(dx * dx + dz * dz);
        const localRadius = getVolcanoRadius(y, angle);

        if (distance > localRadius) continue;

        // 분화구의 그릇 형태 공간 보존
        if (y >= topY - VOLCANO.craterDepth) {
          const depth = topY - y;

          const craterRadius =
            VOLCANO.craterRadius -
            (VOLCANO.craterRadius - 12) *
            (depth / VOLCANO.craterDepth);

          if (distance < craterRadius - 1) continue;
        }

        try {
          const block = dimension.getBlock({
            x: VOLCANO.x + dx,
            y,
            z: VOLCANO.z + dz
          });

          // 공기만 채우고 기존 블록은 보존
          if (block && airTypes.includes(block.typeId)) {
            block.setType(material);
          }
        } catch (error) {
          skipped++;
        }

        processed++;

        if (processed % 200 === 0) yield;
      }
    }
  }

  console.warn("[VolcanoRepair] 화산 내부 채우기 완료");


  console.warn("[VolcanoRepair] 화산 내부 채우기 완료");


  console.warn("[VolcanoRepair] 외곽 확장 완료");

  // ========================================
  // 2. 분화구 내부 벽 보수
  // ========================================

  console.warn("[VolcanoRepair] 분화구 보수 시작");

  for (let depth = 1; depth <= VOLCANO.craterDepth; depth++) {
    const y = topY - depth;

    const newRadius =
      VOLCANO.craterRadius -
      (VOLCANO.craterRadius - 12) *
      (depth / VOLCANO.craterDepth);

    const oldRadius =
      50 - (50 - 12) * (depth / 50);

    const maxRadius = Math.ceil(oldRadius + 4);

    for (let dx = -maxRadius; dx <= maxRadius; dx++) {
      for (let dz = -maxRadius; dz <= maxRadius; dz++) {
        const distance = Math.sqrt(dx * dx + dz * dz);

        if (
          distance < newRadius - 1 ||
          distance > oldRadius + 4
        ) {
          continue;
        }

        try {
          const block = dimension.getBlock({
            x: VOLCANO.x + dx,
            y,
            z: VOLCANO.z + dz
          });

          if (block && airTypes.includes(block.typeId)) {
            block.setType("minecraft:blackstone");
          }
        } catch (error) {
          skipped++;
        }

        processed++;
        if (processed % 200 === 0) yield;
      }
    }
  }

  // 분화구 바닥
  const craterBottomY = topY - VOLCANO.craterDepth - 1;

  for (let dx = -13; dx <= 13; dx++) {
    for (let dz = -13; dz <= 13; dz++) {
      if (dx * dx + dz * dz > 13 * 13) continue;

      placeBlock(
        VOLCANO.x + dx,
        craterBottomY,
        VOLCANO.z + dz,
        "minecraft:blackstone"
      );

      processed++;
      if (processed % 200 === 0) yield;
    }
  }

  // ========================================
  // 3. 분화구 용암 호수
  // ========================================

  console.warn("[VolcanoRepair] 용암 호수 생성 시작");

  const lakeY = topY - 8;
  const lakeRadius = 36;

  // 용암 바로 아래에는 인공 바닥/발판을 만들지 않는다.
  // 특수 강화 장치는 지하 전용 강화방 내부에 배치한다.

  // 호수 용암
  for (let dx = -lakeRadius; dx <= lakeRadius; dx++) {
    for (let dz = -lakeRadius; dz <= lakeRadius; dz++) {
      if (dx * dx + dz * dz > lakeRadius * lakeRadius) continue;

      placeBlock(
        VOLCANO.x + dx,
        lakeY,
        VOLCANO.z + dz,
        "minecraft:lava"
      );

      processed++;
      if (processed % 200 === 0) yield;
    }
  }

  // ========================================
  // 4. 6갈래 실제 용암 폭포
  // ========================================

  console.warn("[VolcanoRepair] 6갈래 용암 폭포 경로 생성 시작");

  // 자연 유체 업데이트에만 맡기지 않고, 화산 외벽 표면을 따라
  // 위에서 아래까지 이어지는 연속 용암 경로를 각 방향에 직접 배치한다.
  for (let stream = 0; stream < 6; stream++) {
    const angle = Math.PI * 2 * stream / 6;
    let streamBlocks = 0;

    for (let y = topY - 1; y >= VOLCANO.baseY + 2; y--) {
      const surfaceRadius = getVolcanoRadius(y, angle);
      const streamRadius = surfaceRadius + 0.35;
      const x = Math.round(VOLCANO.x + Math.cos(angle) * streamRadius);
      const z = Math.round(VOLCANO.z + Math.sin(angle) * streamRadius);

      placeBlock(x, y, z, "minecraft:lava");
      streamBlocks++;
      processed++;
      if (processed % 200 === 0) yield;
    }

    console.warn(
      `[VolcanoRepair] 용암 폭포 ${stream + 1}/6 경로 생성 완료: ${streamBlocks}블록`
    );
    yield;
  }

  console.warn("[VolcanoRepair] 6갈래 연속 용암 폭포 생성 완료");

  // ========================================
  // 5. 혼합형 나선 등반로
  // ========================================

  console.warn("[VolcanoRepair] 등반로 생성 시작");

  const pathSteps = 6000;
  const pathTurns = 2.5;

  for (let step = 0; step <= pathSteps; step++) {
    const progress = step / pathSteps;

    const y = Math.floor(
      VOLCANO.baseY + 8 +
      progress * (VOLCANO.height - 16)
    );

    const angle =
      progress * Math.PI * 2 * pathTurns;

    const radius =
      getVolcanoRadius(y, angle) - 3.5;

    const centerX =
      VOLCANO.x + Math.cos(angle) * radius;

    const centerZ =
      VOLCANO.z + Math.sin(angle) * radius;

    // 5블록 폭 등반로
    for (let width = -3; width <= 3; width++) {
      const x = Math.floor(
        centerX - Math.sin(angle) * width
      );

      const z = Math.floor(
        centerZ + Math.cos(angle) * width
      );

      // 바닥
      placeBlock(
        x,
        y - 1,
        z,
        "minecraft:polished_basalt"
      );

      // 플레이어 이동 공간
      placeBlock(x, y, z, "minecraft:air");
      placeBlock(x, y + 1, z, "minecraft:air");
    }

    processed++;
    if (processed % 200 === 0) yield;
  }

  console.warn("[VolcanoRepair] 화산 보수 완료");
  console.warn(`[VolcanoRepair] 처리 블록: ${processed}`);
  console.warn(`[VolcanoRepair] 접근 실패: ${skipped}`);

  // 이전 강화방의 던전 중첩 흔적을 던전 재생성 전에 제거한다.
  // 이어지는 던전 생성기가 이 영역을 다시 채우므로 던전 구조는 보존된다.
  for (let x = 693; x <= 707; x++) {
    for (let z = 693; z <= 707; z++) {
      for (let y = 113; y <= 150; y++) {
        try {
          const block = dimension.getBlock({ x, y, z });
          if (block) block.setType("minecraft:air");
        } catch (error) {
          skipped++;
        }
        processed++;
        if (processed % 200 === 0) yield;
      }
    }
  }

  // 화산 내부 던전은 강화방과 분리된 독립 장소로 먼저 생성한다.
  yield* generateVolcanoInteriorDungeon(dimension);
  yield* generateVolcanoShrineAndForge(dimension);

  // 화산/던전/신전 작업이 끝난 뒤 청크 로더를 반환하고 마을 전용 로더를 시작한다.
  removeVolcanoChunks();
  world.setDynamicProperty("rpg_volcano_generated_v1", true);
  VOLCANO_REPAIR_COMPLETE = true;
  if (typeof startTownGeneration === "function") system.runTimeout(() => startTownGeneration(), 40);
}


// ========================================
// 분화구 공중 신전 + 지하 대장장이 전용 강화방
// ========================================

