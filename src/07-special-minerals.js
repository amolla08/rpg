const NETHER_SPECIAL_MINERALS = {
  "minecraft:netherrack": true,
  "minecraft:basalt": true,
  "minecraft:smooth_basalt": true,
  "minecraft:blackstone": true
};

const NETHER_MINERAL_CHANCE = 0.01;

// 네더 특수 광물 획득 판정
world.afterEvents.playerBreakBlock.subscribe((event) => {
  const player = event.player;
  const block = event.block;

  // 네더에서만 작동
  if (block.dimension.id !== "minecraft:nether") return;

  // 지정된 네더 일반 블록만 판정
  const brokenId = event.brokenBlockPermutation.type.id;

  if (!NETHER_SPECIAL_MINERALS[brokenId]) return;

  // 지열 결정 획득 판정
  const getGeothermal = Math.random() < NETHER_MINERAL_CHANCE;

  // 재의 수정 획득 판정
  const getAsh = Math.random() < NETHER_MINERAL_CHANCE;

  if (!getGeothermal && !getAsh) return;

  const dimension = block.dimension;
  const location = {
    x: block.location.x + 0.5,
    y: block.location.y + 0.5,
    z: block.location.z + 0.5
  };

  system.run(() => {
    try {
      if (getGeothermal) {
        dimension.spawnItem(
          new ItemStack("rpg:geothermal_crystal", 1),
          location
        );
      }

      if (getAsh) {
        dimension.spawnItem(
          new ItemStack("rpg:ash_crystal", 1),
          location
        );
      }

      if (getGeothermal && getAsh) {
        player.onScreenDisplay.setActionBar(
          "§d[특수 광물 발견] §e지열 결정 +1 §7/ §c재의 수정 +1"
        );
      } else if (getGeothermal) {
        player.onScreenDisplay.setActionBar(
          "§d[특수 광물 발견] §e지열 결정 +1"
        );
      } else {
        player.onScreenDisplay.setActionBar(
          "§d[특수 광물 발견] §c재의 수정 +1"
        );
      }
    } catch (error) {
      console.warn(`[NetherMineral] 오류: ${error}`);
    }
  });
});

// ========================================
// 특수 광물 블록 채굴 보상
// ========================================

const SPECIAL_ORE_DROPS = {
  "rpg:magic_crystal_ore": "rpg:magic_crystal",
  "rpg:ancient_ore": "rpg:ancient_metal",
  "rpg:sunstone_ore": "rpg:sunstone",
  "rpg:abyss_crystal_ore": "rpg:abyss_crystal",
  "rpg:flame_stone_ore": "rpg:flame_stone",
  "rpg:demon_ore": "rpg:demon_metal"
};

world.afterEvents.playerBreakBlock.subscribe((event) => {
  const brokenId = event.brokenBlockPermutation.type.id;
  const dropItem = SPECIAL_ORE_DROPS[brokenId];

  if (!dropItem) return;

  const dimension = event.block.dimension;

  const location = {
    x: event.block.location.x + 0.5,
    y: event.block.location.y + 0.5,
    z: event.block.location.z + 0.5
  };

  system.run(() => {
    try {
      dimension.spawnItem(
        new ItemStack(dropItem, 1),
        location
      );
    } catch (error) {
      console.warn(`[SpecialOre] 채굴 보상 오류: ${error}`);
    }
  });
});
// ========================================
// 태양석 광석 생성 시스템
// ========================================

const SUNSTONE_SITE = {
  x: 700,
  z: 700,
  y: -30
};

// 특수 강화 장소 외벽에서 최소 10블록 떨어진 위치
const SUNSTONE_POSITIONS = [
  [-38,  0, -12],
  [-42,  2,   8],
  [-36, -2,  20],

  [ 38,  1,  12],
  [ 42, -3,  -8],
  [ 36,  2, -20],

  [-12,  0, -38],
  [  8,  3, -42],
  [ 20, -2, -36],

  [ 12,  1,  38],
  [ -8, -3,  42],
  [-20,  2,  36]
];

const SUNSTONE_REPLACEABLE = [
  "minecraft:stone",
  "minecraft:deepslate",
  "minecraft:tuff"
];

const sunstoneChecked = new Set();
let sunstoneGenerationComplete = false;

function generateSunstoneOres() {
  if (sunstoneGenerationComplete) return;

  const dimension = world.getDimension("overworld");

  for (let i = 0; i < SUNSTONE_POSITIONS.length; i++) {
    if (sunstoneChecked.has(i)) continue;

    const [offsetX, offsetY, offsetZ] = SUNSTONE_POSITIONS[i];

    const location = {
      x: SUNSTONE_SITE.x + offsetX,
      y: SUNSTONE_SITE.y + offsetY,
      z: SUNSTONE_SITE.z + offsetZ
    };

    try {
      const block = dimension.getBlock(location);

      // 청크가 아직 로드되지 않았다면 다음에 다시 시도
      if (!block) continue;

      if (SUNSTONE_REPLACEABLE.includes(block.typeId)) {
        block.setType("rpg:sunstone_ore");
      }

      sunstoneChecked.add(i);
    } catch (error) {
      // 로드되지 않은 위치는 다음 실행 때 재시도
      continue;
    }
  }

  if (sunstoneChecked.size === SUNSTONE_POSITIONS.length) {
    sunstoneGenerationComplete = true;
    console.warn("[Sunstone] 태양석 생성 작업 완료");
  }
}

system.runInterval(() => {
  if (sunstoneGenerationComplete) return;

  for (const player of world.getPlayers()) {
    if (player.dimension.id !== "minecraft:overworld") continue;

    const dx = player.location.x - SUNSTONE_SITE.x;
    const dz = player.location.z - SUNSTONE_SITE.z;

    if (Math.sqrt(dx * dx + dz * dz) <= 80) {
      generateSunstoneOres();
      break;
    }
  }
}, 100);
// ========================================
