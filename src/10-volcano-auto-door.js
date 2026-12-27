function volcanoDoorSetBlock(dimension, x, y, z, typeId) {
  try {
    const block = dimension.getBlock({ x, y, z });
    if (!block) {
      console.warn(`[VolcanoDoor] 블록 접근 실패: ${x}, ${y}, ${z}`);
      return false;
    }
    block.setType(typeId);
    return true;
  } catch (error) {
    console.warn(`[VolcanoDoor] 블록 변경 실패(${x}, ${y}, ${z}): ${error}`);
    return false;
  }
}

function generateVolcanoAutoDoor(dimension) {
  const door = VOLCANO_AUTO_DOOR;
  let failed = 0;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      if (!volcanoDoorSetBlock(dimension, door.x + dx, door.y, door.z + dz, door.closedBlock)) failed++;
    }
  }
  if (failed) console.warn(`[VolcanoDoor] 해치 설치 실패 ${failed}개`);
  setVolcanoDoorState(dimension, false);
  setVolcanoRoomDoorState(dimension, false);
  console.warn("[VolcanoDoor] 용암통로방 천장형 자동 해치 생성 완료");
}

function setVolcanoRoomDoorState(dimension, open) {
  const door = VOLCANO_ROOM_DOOR;
  for (let x = 727; x <= 728; x++) {
    for (let z = door.z - 1; z <= door.z + 1; z++) {
      for (let y = door.y; y < door.y + door.height; y++) {
        volcanoDoorSetBlock(dimension, x, y, z, open ? "minecraft:air" : "minecraft:polished_blackstone_bricks");
      }
    }
  }
  door.open = open;
}

// 용암통로방 안의 레버로 오른쪽 자석석방 문을 여닫는다.
world.afterEvents.playerInteractWithBlock.subscribe((event) => {
  const block = event.block;
  const player = event.player;
  if (!block || !player || block.typeId !== "minecraft:lever") return;
  const p = block.location;
  if (p.x !== 719 || p.y !== BLACKSMITH_FORGE.floorY + 1 || p.z !== 700) return;
  const next = !VOLCANO_ROOM_DOOR.open;
  setVolcanoRoomDoorState(player.dimension, next);
  player.sendMessage(next
    ? "§6[화산 신전] §a오른쪽 자석석방 문이 열렸습니다."
    : "§6[화산 신전] §c오른쪽 문이 닫혔습니다.");
});

// ========================================
// 자석석 활성화: 대장장이 Lv.25 이상만 가능
// 활성화한 플레이어를 기존 강화방으로 텔레포트한다.
// ========================================

world.afterEvents.playerInteractWithBlock.subscribe((event) => {
  const player = event.player;
  const block = event.block;
  if (!player || !block || block.typeId !== "minecraft:lodestone") return;

  if (
    block.location.x !== 732 ||
    block.location.y !== BLACKSMITH_FORGE.floorY + 1 ||
    block.location.z !== 700
  ) return;

  if (getJob(player) !== "smith" || getJobLevel(player, "smith") < 25) {
    player.sendMessage("§c대장장이 Lv.25 이상만 자석석을 작동시킬 수 있습니다.");
    return;
  }

  VOLCANO_AUTO_DOOR.activated = true;

  try {
    player.teleport(
      {
        x: BLACKSMITH_FORGE.x + 6.5,
        y: BLACKSMITH_FORGE.floorY + 1,
        z: BLACKSMITH_FORGE.z + 6.5
      },
      { dimension: world.getDimension("overworld") }
    );
    player.sendMessage("§6[화산 신전] §a자석석이 작동했습니다. 강화방으로 이동합니다.");
    console.warn(`[VolcanoDoor] ${player.name} 님이 자석석을 작동하고 강화방으로 이동함`);
  } catch (error) {
    player.sendMessage("§c강화방 이동에 실패했습니다. 잠시 후 다시 시도하세요.");
    console.warn(`[VolcanoDoor] 강화방 텔레포트 실패: ${error}`);
  }
});

// ========================================
// 대장장이 전용 강화대 재료 제한
// 특수 광물/결정만 손에 든 상태에서 강화대를 사용할 수 있다.
// ========================================

const BLACKSMITH_SPECIAL_MATERIALS = new Set([
  "rpg:magic_crystal",
  "rpg:ancient_metal",
  "rpg:sunstone",
  "rpg:abyss_crystal",
  "rpg:flame_stone",
  "rpg:demon_metal",
  "rpg:strong_soul_stone",
  "rpg:geothermal_crystal",
  "rpg:ash_crystal"
]);

world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
  const block = event.block;
  const player = event.player;
  if (!block || !player || block.typeId !== "minecraft:smithing_table") return;

  const p = block.location;
  if (
    p.x !== BLACKSMITH_FORGE.x ||
    p.y !== BLACKSMITH_FORGE.floorY + 2 ||
    p.z !== BLACKSMITH_FORGE.z
  ) return;

  if (getJob(player) !== "smith" || !isInsideBlacksmithForge(player.location)) {
    event.cancel = true;
    player.sendMessage("§c이 강화 작업대는 대장장이 전용입니다.");
    return;
  }

  const inventory = player.getComponent("minecraft:inventory")?.container;
  const held = inventory?.getItem(player.selectedSlotIndex);
  if (!held || !BLACKSMITH_SPECIAL_MATERIALS.has(held.typeId)) {
    event.cancel = true;
    player.sendMessage("§c특수 강화 재료를 손에 들어야 강화 작업대를 사용할 수 있습니다.");
  }
});

// ========================================
// 천장형 자동 해치 접근 감지
// ========================================

let volcanoDoorControllerStarted = false;

function startVolcanoAutoDoorController(dimension) {
  if (volcanoDoorControllerStarted) return;
  volcanoDoorControllerStarted = true;
  const door = VOLCANO_AUTO_DOOR;

  system.runInterval(() => {
    const nearHatch = world.getAllPlayers().some((player) => {
      if (player.dimension.id !== dimension.id) return false;
      const p = player.location;
      return Math.abs(p.x - door.x) <= 2 &&
        Math.abs(p.z - door.z) <= 2 &&
        p.y >= door.y - 3 && p.y <= door.y + 4;
    });
    if (nearHatch && !door.open) setVolcanoDoorState(dimension, true);
    else if (!nearHatch && door.open) setVolcanoDoorState(dimension, false);
  }, 1);

  console.warn("[VolcanoDoor] 천장 해치 상하 접근 감지 시작");
}

function setVolcanoDoorState(dimension, open) {
  const door = VOLCANO_AUTO_DOOR;
  let failed = 0;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      if (!volcanoDoorSetBlock(dimension, door.x + dx, door.y, door.z + dz,
        open ? "minecraft:air" : door.closedBlock)) failed++;
    }
  }
  door.open = open;
  if (failed) console.warn(`[VolcanoDoor] 상태 변경 실패 ${failed}개`);
  console.warn(open ? "[VolcanoDoor] 천장 해치 열림" : "[VolcanoDoor] 천장 해치 닫힘");
}

// ========================================
// 화산 내부 고대 신전 던전
// ========================================
