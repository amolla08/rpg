const VOLCANO_HATCH_ACTIVATED_KEY = "rpg_volcano_hatch_activated_v1";
try { VOLCANO_AUTO_DOOR.activated = world.getDynamicProperty(VOLCANO_HATCH_ACTIVATED_KEY) === true; } catch {}

function volcanoDoorSetBlock(dimension, x, y, z, typeId) {
  try {
    const block = dimension.getBlock({ x, y, z });
    if (!block) {
      console.warn("[VolcanoDoor] 청크/블록 접근 실패: " + x + "," + y + "," + z);
      return false;
    }
    block.setType(typeId);
    return true;
  } catch (error) {
    console.warn("[VolcanoDoor] 블록 변경 실패: " + x + "," + y + "," + z + " " + error);
    return false;
  }
}

function generateVolcanoAutoDoor(dimension) {
  setVolcanoDoorState(dimension, false);
  setVolcanoRoomDoorState(dimension, false);
  console.warn("[VolcanoDoor] 용암통로 측면 자동문과 자석석방 레버문 초기화 완료");
}

function setVolcanoRoomDoorState(dimension, open) {
  const door = VOLCANO_ROOM_DOOR;
  let failed = 0;
  for (let x = door.x; x <= door.x + 1; x++) {
    for (let z = door.z - 1; z <= door.z + 1; z++) {
      for (let y = door.y; y < door.y + door.height; y++) {
        if (!volcanoDoorSetBlock(dimension, x, y, z,
          open ? "minecraft:air" : "minecraft:polished_blackstone_bricks")) failed++;
      }
    }
  }
  if (!failed) door.open = open;
  else console.warn("[VolcanoDoor] 자석석방 문 변경 실패 " + failed + "블록");
  return failed === 0;
}

// 용암통로방 내부 레버로 오른쪽 자석석방 문을 제어한다.
world.afterEvents.playerInteractWithBlock.subscribe((event) => {
  const block = event.block;
  const player = event.player;
  if (!block || !player || block.typeId !== "minecraft:lever") return;
  const p = block.location;
  if (p.x !== 710 || p.y !== VOLCANO_FORGE_AREA.floorY + 1 || p.z !== 700) return;
  const next = !VOLCANO_ROOM_DOOR.open;
  if (setVolcanoRoomDoorState(player.dimension, next)) {
    player.sendMessage(next
      ? "§6[화산 신전] §a자석석방 문이 열렸습니다."
      : "§6[화산 신전] §c자석석방 문이 닫혔습니다.");
  } else {
    player.sendMessage("§c문을 움직이지 못했습니다. 잠시 후 다시 시도하세요.");
  }
});

// 용암통로 바닥의 제어 자석석: 대장장이 Lv.25 이상이 처음 활성화하면 자동문이 작동한다.
world.afterEvents.playerInteractWithBlock.subscribe((event) => {
  const player = event.player;
  const block = event.block;
  if (!player || !block || block.typeId !== "minecraft:lodestone") return;
  const p = block.location;
  if (p.x !== VOLCANO_DOOR_CONTROL_LODESTONE.x || p.y !== VOLCANO_DOOR_CONTROL_LODESTONE.y || p.z !== VOLCANO_DOOR_CONTROL_LODESTONE.z) return;
  if (getJob(player) !== "smith" || getJobLevel(player, "smith") < 25) {
    player.sendMessage("§c대장장이 Lv.25 이상만 자동문을 활성화할 수 있습니다.");
    return;
  }
  VOLCANO_AUTO_DOOR.activated = true;
  try { world.setDynamicProperty(VOLCANO_HATCH_ACTIVATED_KEY, true); }
  catch (error) { console.warn("[VolcanoDoor] 활성화 상태 저장 실패: " + error); }
  player.sendMessage("§6[화산 신전] §a자석석이 활성화되었습니다. 자동문이 작동합니다.");
});

// 자석석방의 별도 입구 자석석: 대장장이 Lv.25 이상이면 강화방으로 즉시 이동한다.
world.afterEvents.playerInteractWithBlock.subscribe((event) => {
  const player = event.player;
  const block = event.block;
  if (!player || !block || block.typeId !== "minecraft:lodestone") return;
  const p = block.location;
  if (p.x !== VOLCANO_FORGE_ENTRY_LODESTONE.x || p.y !== VOLCANO_FORGE_ENTRY_LODESTONE.y || p.z !== VOLCANO_FORGE_ENTRY_LODESTONE.z) return;
  if (getJob(player) !== "smith" || getJobLevel(player, "smith") < 25) {
    player.sendMessage("§c대장장이 Lv.25 이상만 강화방으로 이동할 수 있습니다.");
    return;
  }
  try {
    player.teleport({ x: BLACKSMITH_FORGE.x + 6.5, y: BLACKSMITH_FORGE.floorY + 1, z: BLACKSMITH_FORGE.z + 6.5 },
      { dimension: world.getDimension("overworld") });
    player.sendMessage("§6[화산 신전] §f강화방으로 이동했습니다.");
  } catch (error) {
    player.sendMessage("§c강화방 이동에 실패했습니다.");
    console.warn("[VolcanoDoor] 강화방 텔레포트 실패: " + error);
  }
});

// ========================================
// 대장장이 전용 강화대 재료 제한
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
  if (p.x !== BLACKSMITH_FORGE.x ||
      p.y !== BLACKSMITH_FORGE.floorY + 2 ||
      p.z !== BLACKSMITH_FORGE.z) return;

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
// 자석석 활성화 후 측면 자동문 접근 감지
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
    const playerNearHatch = world.getAllPlayers().some((player) => {
      if (player.dimension.id !== dimension.id) return false;
      const p = player.location;
      return Math.abs(p.x - door.x) <= 2 &&
        Math.abs(p.z - door.z) <= 2 &&
        p.y >= door.y - 2 && p.y <= door.y + door.height + 2;
    });
    if (playerNearHatch && !door.open) setVolcanoDoorState(dimension, true);
    else if (!playerNearHatch && door.open) setVolcanoDoorState(dimension, false);
  }, 1);
  console.warn("[VolcanoDoor] 접근 감지형 측면 자동문 시작");
}

function setVolcanoDoorState(dimension, open) {
  const door = VOLCANO_AUTO_DOOR;
  let failed = 0;
  for (let x = door.x; x <= door.x + 1; x++) {
    for (let z = door.z - 1; z <= door.z + 1; z++) {
      for (let y = door.y; y < door.y + door.height; y++) {
        if (!volcanoDoorSetBlock(dimension, x, y, z,
          open ? door.openBlock : door.closedBlock)) failed++;
      }
    }
  }
  if (!failed) door.open = open;
  else console.warn("[VolcanoDoor] 측면 자동문 변경 실패 " + failed + "블록");
  return failed === 0;
}
