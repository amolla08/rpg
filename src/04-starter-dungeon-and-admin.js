// 던전 1차 시스템: 관리자 명령으로 시험 생성
// 일반 던전이 기본이며 20% 확률로 중급 던전으로 강화된다.
// 확률은 DUNGEON_UPGRADE_CHANCE 값으로 조정 가능.
// ==========================================
const DUNGEON_UPGRADE_CHANCE = 0.20;
const DUNGEON_BUILD_RADIUS = 12;

function setDungeonBlock(dimension, x, y, z, typeId) {
  try {
    dimension.getBlock({ x, y, z })?.setType(typeId);
  } catch {}
}

function buildStarterDungeon(player) {
  const dimension = player.dimension;
  const center = {
    x: Math.floor(player.location.x) + DUNGEON_BUILD_RADIUS,
    y: Math.max(-50, Math.floor(player.location.y) - 1),
    z: Math.floor(player.location.z) + DUNGEON_BUILD_RADIUS
  };
  const upgraded = Math.random() < DUNGEON_UPGRADE_CHANCE;
  const tier = upgraded ? "intermediate" : "normal";
  const label = upgraded ? "중급 던전" : "일반 던전";
  const half = 5;
  const wallHeight = 4;

  // 11x11 규모의 첫 시험용 석재 던전 방을 생성한다.
  for (let dx = -half; dx <= half; dx++) {
    for (let dz = -half; dz <= half; dz++) {
      setDungeonBlock(dimension, center.x + dx, center.y, center.z + dz, "minecraft:polished_deepslate");
      for (let dy = 1; dy <= wallHeight; dy++) {
        const edge = Math.abs(dx) === half || Math.abs(dz) === half;
        const doorway = dz === half && dx === 0 && dy <= 2;
        setDungeonBlock(dimension, center.x + dx, center.y + dy, center.z + dz,
          edge && !doorway ? "minecraft:deepslate_bricks" : "minecraft:air");
      }
    }
  }
  // 지붕과 입구 조명
  for (let dx = -half; dx <= half; dx++) {
    for (let dz = -half; dz <= half; dz++) {
      setDungeonBlock(dimension, center.x + dx, center.y + wallHeight + 1, center.z + dz, "minecraft:deepslate_tiles");
    }
  }
  setDungeonBlock(dimension, center.x, center.y + 2, center.z + half, "minecraft:air");
  setDungeonBlock(dimension, center.x, center.y + 3, center.z + half, "minecraft:air");
  setDungeonBlock(dimension, center.x - 3, center.y + 2, center.z - 3, "minecraft:torch");
  setDungeonBlock(dimension, center.x + 3, center.y + 2, center.z - 3, "minecraft:torch");

  const mobs = upgraded
    ? ["minecraft:husk", "minecraft:stray", "minecraft:witch", "minecraft:husk", "minecraft:vindicator"]
    : ["minecraft:zombie", "minecraft:skeleton", "minecraft:spider"];
  const spawnCount = upgraded ? 5 : 3;
  for (let i = 0; i < spawnCount; i++) {
    const mobId = mobs[i % mobs.length].replace("minecraft: ", "minecraft:");
    try {
      dimension.spawnEntity(mobId, {
        x: center.x + (i % 3) - 1,
        y: center.y + 1,
        z: center.z + Math.floor(i / 3) - 1
      });
    } catch {}
  }

  // 보상 상자: 등급별 기본 보상. 후속 단계에서 전용 테이블로 확장한다.
  setDungeonBlock(dimension, center.x, center.y + 1, center.z - 4, "minecraft:chest");
  try {
    const chest = dimension.getBlock({ x: center.x, y: center.y + 1, z: center.z - 4 });
    const inventory = chest?.getComponent("minecraft:inventory")?.container;
    if (inventory) {
      inventory.addItem(new ItemStack("minecraft:iron_ingot", upgraded ? 8 : 4));
      inventory.addItem(new ItemStack("minecraft:emerald", upgraded ? 5 : 2));
      inventory.addItem(new ItemStack("minecraft:golden_apple", upgraded ? 2 : 1));
    }
  } catch {}

  player.sendMessage(`§6[던전 발견] §f${label}이 생성되었습니다!`);
  player.sendMessage(`§7위치: X ${center.x}, Y ${center.y}, Z ${center.z} · ${upgraded ? "강화 출현" : "기본 출현"}`);
  try {
    world.sendMessage(`§6[던전 소식] §f${player.name}님이 ${label}을 발견했습니다!`);
  } catch {}
}

system.afterEvents.scriptEventReceive.subscribe((event) => {
  const player = event.sourceEntity;
  if (player?.typeId !== "minecraft:player") return;
  const arg = (event.message || "").trim();

  if (event.id === "dungeon:spawn") {
    if (!isJobTestAdmin(player)) {
      player.sendMessage("§c[권한 없음] 던전 시험 생성은 job_admin 관리자만 사용할 수 있습니다.");
      return;
    }
    buildStarterDungeon(player);
  } else if (event.id === "job:menu") {
    showJobSelectMenu(player);
  } else if (event.id === "job:catalog") {
    showJobCatalog(player);
  } else if (event.id === "job:level" || event.id === "job:xp" || event.id === "job:reset") {
    if (!isJobTestAdmin(player)) {
      player.sendMessage("§c[권한 없음] 이 테스트 명령어는 관리자만 사용할 수 있습니다. 월드 운영자에게 job_admin 태그를 요청하세요.");
      return;
    }
    if (event.id === "job:level") {
    const level = Number(arg);
    if (!Number.isFinite(level)) {
      player.sendMessage("§c사용법: /scriptevent job:level <1~50>");
      return;
    }
      setJobLevelForTesting(player, level);
    } else if (event.id === "job:xp") {
    const amount = Number(arg);
    if (!Number.isFinite(amount) || amount <= 0) {
      player.sendMessage("§c사용법: /scriptevent job:xp <양수>");
      return;
    }
    if (!getJob(player)) {
      player.sendMessage("§c[테스트] 먼저 직업을 선택해야 합니다.");
      return;
    }
      addJobXp(player, amount, "테스트 경험치 지급");
    } else if (event.id === "job:reset") {
      resetJobProgressForTesting(player);
    }
  }
});

// ========================================
