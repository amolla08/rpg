// ========================================
// 화산 자동문 생성 및 출입 제어
// ========================================

function generateVolcanoAutoDoor(dimension) {
  const door = VOLCANO_AUTO_DOOR;

  // 문틀은 기존 위치와 방향을 유지한다.
  for (let y = 0; y < door.height + 2; y++) {
    for (const z of [696, 705]) {
      dimension.getBlock({
        x: door.x,
        y: door.y + y,
        z
      })?.setType(door.closedBlock);
    }
  }

  setVolcanoDoorState(dimension, false);
  console.warn("[VolcanoDoor] 자동문 생성 완료");
}

// ========================================
// 자석석 활성화: 대장장이 Lv.25 이상만 가능
// 활성화한 플레이어를 기존 강화방으로 텔레포트한다.
// ========================================

world.afterEvents.playerInteractWithBlock.subscribe((event) => {
  const player = event.player;
  const block = event.block;
  if (!player || !block || block.typeId !== "minecraft:lodestone") return;

  if (
    block.location.x !== 734 ||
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
// 자동문 접근 감지
// 문과 같은 높이(Y좌표 기준 1.5블록 이내)에서
// 문 정면 1.5블록 안으로 접근하면 열고, 통과해 멀어지면 닫는다.
// ========================================

let volcanoDoorControllerStarted = false;

function startVolcanoAutoDoorController(dimension) {
  if (volcanoDoorControllerStarted) return;
  volcanoDoorControllerStarted = true;

  const door = VOLCANO_AUTO_DOOR;

  system.runInterval(() => {
    if (!door.activated) {
      if (door.open) setVolcanoDoorState(dimension, false);
      return;
    }

    const playersNearDoor = world.getAllPlayers().some((player) => {
      if (player.dimension.id !== dimension.id) return false;

      const pos = player.location;
      const verticalDistance = Math.abs(pos.y - door.y);
      const distanceToDoorPlane = Math.abs(pos.x - door.x);
      const distanceAcrossDoor = Math.abs(pos.z - door.z);

      // Y좌표 차이가 1.5블록 이내여야 하며,
      // 문 정면과 좌우 폭에서도 1.5블록 안에 있어야 한다.
      return verticalDistance <= 1.5 &&
        distanceToDoorPlane <= 1.5 &&
        distanceAcrossDoor <= 1.5;
    });

    if (playersNearDoor && !door.open) {
      setVolcanoDoorState(dimension, true);
    } else if (!playersNearDoor && door.open) {
      // 플레이어가 문에서 벗어나 통과하면 즉시 닫는다.
      setVolcanoDoorState(dimension, false);
    }
  }, 1);

  console.warn("[VolcanoDoor] Y좌표 기준 1.5블록 접근/통과 감지 시작");
}

// ========================================
// 자동문 열기/닫기
// ========================================

function setVolcanoDoorState(dimension, open) {
  const door = VOLCANO_AUTO_DOOR;

  for (let y = 0; y < door.height; y++) {
    // 기존 문짝 위치를 비운다.
    for (let z = 697; z <= 704; z++) {
      dimension.getBlock({
        x: door.x,
        y: door.y + y,
        z
      })?.setType("minecraft:air");
    }

    if (open) {
      // 문짝은 통로 바깥쪽으로 이동한다.
      for (const z of [697, 698, 703, 704]) {
        dimension.getBlock({
          x: door.x,
          y: door.y + y,
          z
        })?.setType(door.closedBlock);
      }
    } else {
      // 닫히면 중앙 통로를 다시 막는다.
      for (let z = 699; z <= 702; z++) {
        dimension.getBlock({
          x: door.x,
          y: door.y + y,
          z
        })?.setType(door.closedBlock);
      }
    }
  }

  door.open = open;
  console.warn(open ? "[VolcanoDoor] 문 열림" : "[VolcanoDoor] 문 닫힘");
}

// ========================================
// 화산 내부 고대 신전 던전
// ========================================
