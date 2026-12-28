// 블록 파괴 제한
world.beforeEvents.playerBreakBlock.subscribe((event) => {
  const player = event.player;
  const block = event.block;
  const blockId = block.typeId;
  const job = getJob(player);

  if (typeof isTownProtectedLocation === "function" && isTownProtectedLocation(block.location)) {
    const farmerHarvest = typeof isTownFarmLocation === "function" &&
      isTownFarmLocation(block.location) && job === "farmer" && CROP_BLOCKS.has(blockId);
    if (!farmerHarvest) {
      event.cancel = true;
      notify(player, "§c[마을 보호] 마을 건축물과 시설은 파괴할 수 없습니다.");
      return;
    }
  }

  if (!job) return;

  if (ORE_BLOCKS.has(blockId) && job !== "miner") {
    event.cancel = true;
    notify(player, "§c[직업 제한] 광물 채굴은 광부(miner)만 할 수 있습니다!");
    return;
  }

  if (CROP_BLOCKS.has(blockId) && job !== "farmer") {
    event.cancel = true;
    notify(player, "§c[직업 제한] 농작물 수확은 농부(farmer)만 할 수 있습니다!");
    return;
  }
  // 실제 파괴 전에 성숙한 작물인지 기록
if (job === "farmer" && CROP_BLOCKS.has(blockId)) {
  const key = `${player.id}:${cropLocationKey(
    block.dimension.id,
    block.location
  )}`;

  if (isMatureCrop(block)) {
    MATURE_CROP_BREAKS.add(key);
  }
}

});

// 광부 / 농부 경험치: 실제 블록 파괴가 완료된 뒤 지급
world.afterEvents.playerBreakBlock.subscribe((event) => {
  const player = event.player;
  const brokenId = event.brokenBlockPermutation?.type?.id;
  const job = getJob(player);

 if (job === "miner" && ORE_BLOCKS.has(brokenId)) {
  addJobXp(player, 5, "광석 채굴");

  // 일반 광물 추가 획득
  tryMinerExtraDrop(
    player,
    brokenId,
    event.block.dimension,
    {
      x: event.block.location.x + 0.5,
      y: event.block.location.y + 0.5,
      z: event.block.location.z + 0.5
    }
  );
}

  if (job === "farmer" && CROP_BLOCKS.has(brokenId)) {
    const key = `${player.id}:${cropLocationKey(
      event.block.dimension.id,
      event.block.location
    )}`;

    const wasMature = MATURE_CROP_BREAKS.has(key);
    MATURE_CROP_BREAKS.delete(key);

    if (!wasMature) return;

    // 호박·수박을 부쉈다면 설치 기록도 제거
    if (
      brokenId === "minecraft:pumpkin" ||
      brokenId === "minecraft:melon_block"
    ) {
      const placedCrops = loadPlayerPlacedCrops();
      const locationKey = cropLocationKey(
        event.block.dimension.id,
        event.block.location
      );

      placedCrops.delete(locationKey);
      savePlayerPlacedCrops(placedCrops);
    }

    addJobXp(player, 3, "작물 수확");

    // 실제 수확이 완료된 경우에만 추가 수확 판정
    const bonusItemId = CROP_BONUS_DROPS[brokenId];
    if (bonusItemId) {
      const farmerLevel = getJobLevel(player, "farmer");
      const bonusChance = Math.min(0.8, 0.3 + Math.floor(farmerLevel / 5) * 0.05);
      if (Math.random() < bonusChance) {
        const bonusAmount = Math.random() < 0.5 ? 1 : 2;
        const location = {
          x: event.block.location.x + 0.5,
          y: event.block.location.y + 0.5,
          z: event.block.location.z + 0.5
        };
        try {
          event.block.dimension.spawnItem(new ItemStack(bonusItemId, bonusAmount), location);
          player.onScreenDisplay.setActionBar(`§a[농부 행운] 추가 수확 +${bonusAmount}!`);
        } catch {}
      }
    }
  }
});

// 모든 직업은 몬스터 처치 경험치를 얻는다. 탐험가는 추가 보너스.
const MOB_XP = {
  "minecraft:chicken":1,"minecraft:cow":1,"minecraft:pig":1,"minecraft:sheep":1,"minecraft:rabbit":1,"minecraft:goat":1,"minecraft:horse":1,"minecraft:donkey":1,"minecraft:llama":1,"minecraft:camel":1,"minecraft:sniffer":1,
  "minecraft:zombie":5,"minecraft:skeleton":5,"minecraft:creeper":6,"minecraft:spider":5,"minecraft:cave_spider":6,"minecraft:drowned":6,"minecraft:husk":6,"minecraft:stray":6,"minecraft:slime":5,"minecraft:magma_cube":6,"minecraft:witch":10,"minecraft:enderman":10,"minecraft:blaze":10,"minecraft:ghast":12,"minecraft:piglin_brute":12,"minecraft:guardian":10,"minecraft:elder_guardian":30,"minecraft:warden":40,"minecraft:ravager":20,"minecraft:wither":40,"minecraft:ender_dragon":50
};

// 사망 시 일반 인벤토리에서 무작위 슬롯 3칸 드롭
function dropRandomInventorySlots(player, count = 3) {
  try {
    const inventory = player.getComponent("minecraft:inventory")?.container;
    if (!inventory) return;

    // 아이템이 들어 있는 슬롯만 수집
    const occupiedSlots = [];

    for (let i = 0; i < inventory.size; i++) {
      const candidate = inventory.getItem(i);
      // 직업 선택 종이는 사망 시 무작위 드롭 대상에서 제외한다.
      if (candidate && candidate.typeId !== "minecraft:paper") {
        occupiedSlots.push(i);
      }
    }

    // 무작위 순서로 섞기
    for (let i = occupiedSlots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [occupiedSlots[i], occupiedSlots[j]] =
        [occupiedSlots[j], occupiedSlots[i]];
    }

    // 최대 3칸 선택
    const selectedSlots = occupiedSlots.slice(
      0,
      Math.min(count, occupiedSlots.length)
    );

    for (const slot of selectedSlots) {
      const item = inventory.getItem(slot);
      if (!item) continue;

      // 원본 아이템 복사
      const droppedItem = item.clone();

      // 먼저 인벤토리에서 제거
      inventory.setItem(slot, undefined);

      try {
        // 사망 위치에 아이템 전체 수량 드롭
        player.dimension.spawnItem(droppedItem, player.location);
      } catch (error) {
        // 드롭 실패 시 원래 슬롯 복구
        inventory.setItem(slot, item);
      }
    }
  } catch (error) {
    console.warn(`[DeathDrop] 오류: ${error}`);
  }
}

world.afterEvents.entityDie.subscribe((event) => {
  try {
    const dead = event.deadEntity;
    const killer = event.damageSource?.damagingEntity;
    
    if (dead?.typeId === "minecraft:player") {
  // 사망 시 무작위 인벤토리 3칸 드롭
  dropRandomInventorySlots(dead, 3);

  // 기존 직업 경험치 사망 페널티 유지
  const job = getJob(dead);
  if (job) {
    const progress = getJobProgress(dead, job);
    const level = progress.level;
    const halfOfLevelRequirement = Math.ceil(
      xpForNextLevel(Math.max(1, level - 1)) / 2
    );
    removeJobXp(dead, halfOfLevelRequirement, "사망으로 경험치 감소");
  }

  return;
}

    if (killer?.typeId !== "minecraft:player") return;
    const job = getJob(killer);
    if (!job) return;
    const base = MOB_XP[dead?.typeId] ?? (dead?.typeId?.includes("_villager") ? 1 : 5);
    const amount = job === "explorer" ? Math.ceil(base * 1.5) : base;
    addJobXp(killer, amount, dead?.typeId?.replace("minecraft:", "") || "몬스터 처치");
  } catch {}
});

// 탐험가 경험치: 실제 이동 거리 100블록마다 5 EXP (순간이동/차원 이동은 제외)
system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    if (getJob(player) !== "explorer") continue;
    try {
      const dim = player.dimension.id;
      const pos = player.location;
      const prev = EXPLORER_TRACK.get(player.id);
      if (!prev || prev.dimension !== dim) {
        EXPLORER_TRACK.set(player.id, { x: pos.x, y: pos.y, z: pos.z, dimension: dim, distance: 0 });
        continue;
      }
      const dx = pos.x - prev.x, dy = pos.y - prev.y, dz = pos.z - prev.z;
      const moved = Math.sqrt(dx*dx + dy*dy + dz*dz);
      // 한 틱에 지나치게 큰 이동은 순간이동으로 간주
      if (moved <= 8) prev.distance += moved;
      prev.x = pos.x; prev.y = pos.y; prev.z = pos.z;
      if (prev.distance >= 100) {
        prev.distance -= 100;
        addJobXp(player, 5, "탐험 거리 100블록");
      }
      EXPLORER_TRACK.set(player.id, prev);
    } catch {}
  }
}, 20);

// ========================================
// 농부 전용 조리대 / 요리 제작
// ========================================
const FARMER_COOKING_STATION = { x: -70, y: 0, z: 90 };
const FARMER_COOKING_RECIPES = [
  { name: "빵", output: "minecraft:bread", amount: 1,
    ingredients: [{ id: "minecraft:wheat", amount: 3, name: "밀 3개" }] },
  { name: "버섯 스튜", output: "minecraft:mushroom_stew", amount: 1,
    ingredients: [
      { id: "minecraft:bowl", amount: 1, name: "그릇 1개" },
      { id: "minecraft:brown_mushroom", amount: 1, name: "갈색 버섯 1개" },
      { id: "minecraft:red_mushroom", amount: 1, name: "빨간 버섯 1개" }
    ] },
  { name: "비트 수프", output: "minecraft:beetroot_soup", amount: 1,
    ingredients: [
      { id: "minecraft:bowl", amount: 1, name: "그릇 1개" },
      { id: "minecraft:beetroot", amount: 6, name: "비트 6개" }
    ] },
  { name: "호박파이", output: "minecraft:pumpkin_pie", amount: 1,
    ingredients: [
      { id: "minecraft:pumpkin", amount: 1, name: "호박 1개" },
      { id: "minecraft:sugar", amount: 1, name: "설탕 1개" },
      { id: "minecraft:egg", amount: 1, name: "달걀 1개" }
    ] },
  { name: "쿠키", output: "minecraft:cookie", amount: 8,
    ingredients: [
      { id: "minecraft:wheat", amount: 2, name: "밀 2개" },
      { id: "minecraft:cocoa_beans", amount: 1, name: "코코아 콩 1개" }
    ] }
];

function getFarmerCookingInventory(player) {
  return player.getComponent("minecraft:inventory")?.container;
}

function hasFarmerCookingIngredients(container, recipe) {
  for (const ingredient of recipe.ingredients) {
    let count = 0;
    for (let slot = 0; slot < container.size; slot++) {
      const item = container.getItem(slot);
      if (item?.typeId === ingredient.id) count += item.amount;
    }
    if (count < ingredient.amount) return false;
  }
  return true;
}

function hasFarmerCookingOutputSpace(container, recipe) {
  const output = new ItemStack(recipe.output, recipe.amount);
  const remaining = new Map(recipe.ingredients.map(item => [item.id, item.amount]));
  let emptySlots = 0;
  let matchingSpace = 0;
  for (let slot = 0; slot < container.size; slot++) {
    const item = container.getItem(slot);
    if (!item) { emptySlots++; continue; }
    if (item.typeId === recipe.output) matchingSpace += item.maxAmount - item.amount;
    const need = remaining.get(item.typeId);
    if (need > 0) {
      const consumed = Math.min(need, item.amount);
      if (consumed === item.amount) emptySlots++;
      remaining.set(item.typeId, need - consumed);
    }
  }
  if ([...remaining.values()].some(amount => amount > 0)) return false;
  return matchingSpace + emptySlots * output.maxAmount >= recipe.amount;
}

function removeFarmerCookingIngredients(container, recipe) {
  for (const ingredient of recipe.ingredients) {
    let remaining = ingredient.amount;
    for (let slot = 0; slot < container.size && remaining > 0; slot++) {
      const item = container.getItem(slot);
      if (!item || item.typeId !== ingredient.id) continue;
      const removed = Math.min(remaining, item.amount);
      const updated = item.clone();
      updated.amount -= removed;
      container.setItem(slot, updated.amount > 0 ? updated : undefined);
      remaining -= removed;
    }
    if (remaining > 0) return false;
  }
  return true;
}

function showFarmerCookingMenu(player) {
  if (getJob(player) !== "farmer") {
    notify(player, "§c[직업 제한] 농부만 전용 조리대를 사용할 수 있습니다.");
    return;
  }
  const form = new ActionFormData()
    .title("§a농부 전용 조리대")
    .body("제작할 요리를 선택하세요. 재료는 제작 성공 시에만 소모됩니다.");
  for (const recipe of FARMER_COOKING_RECIPES) {
    form.button("§f" + recipe.name + " x" + recipe.amount +
      "\n§7" + recipe.ingredients.map(item => item.name).join(" · "));
  }
  form.button("§8닫기");
  form.show(player).then(result => {
    if (result.canceled || result.selection >= FARMER_COOKING_RECIPES.length) return;
    const recipe = FARMER_COOKING_RECIPES[result.selection];
    const container = getFarmerCookingInventory(player);
    if (!container) {
      notify(player, "§c인벤토리를 확인할 수 없습니다.");
    } else if (!hasFarmerCookingIngredients(container, recipe)) {
      notify(player, "§c[요리 실패] 재료가 부족합니다.");
    } else if (!hasFarmerCookingOutputSpace(container, recipe)) {
      notify(player, "§c[요리 실패] 결과물을 넣을 인벤토리 공간이 부족합니다.");
    } else if (removeFarmerCookingIngredients(container, recipe)) {
      const leftover = container.addItem(new ItemStack(recipe.output, recipe.amount));
      if (leftover) {
        try { player.dimension.spawnItem(leftover, player.location); } catch {}
      }
      notify(player, "§a[요리 완료] " + recipe.name + " x" + recipe.amount);
    } else {
      notify(player, "§c[요리 실패] 재료를 소모하지 못했습니다.");
    }
    system.run(() => showFarmerCookingMenu(player));
  }).catch(error => console.warn("[FarmerCooking] 메뉴 오류: " + error));
}

function isFarmerCookingStation(block) {
  const p = block.location;
  return block.typeId === "minecraft:cauldron" &&
    p.x === FARMER_COOKING_STATION.x &&
    p.y === FARMER_COOKING_STATION.y &&
    p.z === FARMER_COOKING_STATION.z;
}

// 제작대/화로 등 작업 블록 사용 제한 (대장장이 전용)
world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
  const player = event.player;
  const block = event.block;
  const blockId = block.typeId;
  const job = getJob(player);

  if (isFarmerCookingStation(block)) {
    event.cancel = true;
    system.run(() => {
      if (getJob(player) === "farmer") showFarmerCookingMenu(player);
      else notify(player, "§c[직업 제한] 농부만 전용 조리대를 사용할 수 있습니다.");
    });
    return;
  }

  if (!job) return;

  if (WORKSTATION_BLOCKS.has(blockId) && job !== "smith") {
    event.cancel = true;
    notify(player, "§c[직업 제한] 제작/제련/인챈트는 대장장이(smith)만 할 수 있습니다!");
    return;
  }
});

// 대장장이 작업대 성공 행동 추적
// 작업대 UI를 여는 행위는 경험치를 주지 않는다.
const SMITH_ACTION_XP = 5; // 실제 행동 1회당 기본 경험치(추후 밸런스 조정 가능)
const SMITH_RECENT_STATION = new Map();
const SMITH_ACTION_TICK = new Map();

function awardSmithAction(player, reason) {
  if (!player || getJob(player) !== "smith") return;
  if (SMITH_ACTION_TICK.get(player.id) === system.currentTick) return;
  SMITH_ACTION_TICK.set(player.id, system.currentTick);
  addJobXp(player, SMITH_ACTION_XP, reason);
}

// 작업대 상호작용은 성공 행동 판정용으로만 기록한다.
world.afterEvents.playerInteractWithBlock.subscribe((event) => {
  const player = event.player;
  const block = event.block;

  if (!block || block.typeId !== "minecraft:lodestone") return;

  if (
    block.location.x !== BLACKSMITH_FORGE_ENTRY.x ||
    block.location.y !== BLACKSMITH_FORGE_ENTRY.y ||
    block.location.z !== BLACKSMITH_FORGE_ENTRY.z
  ) return;

  // 대장장이 직업 및 Lv.25 조건
  if (
    getJob(player) !== "smith" ||
    getJobLevel(player, "smith") < 25
  ) {
    try {
      player.onScreenDisplay.setActionBar(
        "§7아직 자석석을 작동시킬 수 없다."
      );
    } catch {}
    return;
  }

  const dimension = world.getDimension("overworld");

  // 강화방 천장 개방
  const openY = BLACKSMITH_FORGE.floorY +
    BLACKSMITH_FORGE.interiorHeight + 1;

  try {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const ceilingBlock = dimension.getBlock({
          x: BLACKSMITH_FORGE.x + dx,
          y: openY,
          z: BLACKSMITH_FORGE.z + dz
        });

        if (ceilingBlock) {
          ceilingBlock.setType("minecraft:air");
        }
      }
    }

    player.onScreenDisplay.setActionBar(
      "§6고대 강화방의 천장이 열렸다!"
    );

    console.warn("[BlacksmithForge] 강화방 천장 개방 완료");

  } catch (error) {
    console.warn(`[BlacksmithForge] 천장 개방 실패: ${error}`);
  }
});

// 제작 레시피 성공 이벤트: 실제 제작 결과가 만들어진 경우에만 지급
if (world.afterEvents.playerCraftRecipe) {
  world.afterEvents.playerCraftRecipe.subscribe((event) => {
    const player = event.player;
    if (getJob(player) !== "smith") return;
    if (event.block && WORKSTATION_BLOCKS.has(event.block.typeId)) {
      awardSmithAction(player, "제작 성공");
      SMITH_RECENT_STATION.delete(player.id);
    }
  });
}

function isSuccessfulInventoryOutputChange(event) {
  const before = event.beforeItemStack;
  const after = event.itemStack;
  if (!after) return false;
  if (!before) return true;
  if (before.typeId !== after.typeId) return true;
  if (after.amount > before.amount) return true;

  // 모루 수리처럼 같은 아이템의 내구도가 회복된 경우
  try {
    const beforeDamage = before.getComponent("minecraft:durability")?.damage;
    const afterDamage = after.getComponent("minecraft:durability")?.damage;
    if (typeof beforeDamage === "number" && typeof afterDamage === "number" && afterDamage < beforeDamage) return true;
  } catch {}

  // 인챈트 등 같은 종류의 아이템에 속성이 추가된 경우
  try {
    const beforeEnchantments = before.getComponent("minecraft:enchantable")?.getEnchantments?.() ?? [];
    const afterEnchantments = after.getComponent("minecraft:enchantable")?.getEnchantments?.() ?? [];
    if (afterEnchantments.length > beforeEnchantments.length) return true;
  } catch {}

  return false;
}

// 화로 결과 수령, 모루 수리, 인챈트 결과 수령 등 인벤토리에 결과물이 들어온 경우
world.afterEvents.playerInventoryItemChange.subscribe((event) => {
  const player = event.player;
  if (getJob(player) !== "smith") return;
  if (!isSuccessfulInventoryOutputChange(event)) return;

  const recent = SMITH_RECENT_STATION.get(player.id);
  if (!recent || system.currentTick - recent.tick > 100) return;
  if (recent.dimensionId !== player.dimension.id) return;
  if (recent.blockId === "minecraft:crafting_table") return; // 제작은 playerCraftRecipe 이벤트 사용

  const dx = player.location.x - (recent.location.x + 0.5);
  const dy = player.location.y - (recent.location.y + 0.5);
  const dz = player.location.z - (recent.location.z + 0.5);
  if (Math.sqrt(dx * dx + dy * dy + dz * dz) > 8) return;

  awardSmithAction(player, "제련·수리·인챈트 성공");
});

world.afterEvents.playerLeave.subscribe((event) => {
  SMITH_RECENT_STATION.delete(event.playerId);
  SMITH_ACTION_TICK.delete(event.playerId);
});

// 주민 및 떠돌이 상인 거래 제한 (농부 전용)
world.beforeEvents.playerInteractWithEntity.subscribe((event) => {
  const player = event.player;
  const entityId = event.target.typeId;
  const job = getJob(player);

  // 마을 상인 NPC는 전용 상점 UI로 거래하므로 주민 거래 제한을 적용하지 않는다.
  if (event.target.hasTag("rpg_town_merchant")) return;

  if (!job) return;

  if (TRADER_ENTITIES.has(entityId) && job !== "farmer") {
    event.cancel = true;
    notify(player, "§c[직업 제한] 주민/상인 거래는 농부(farmer)만 할 수 있습니다!");
    return;
  }
});

// ========================================
// 네더 특수 광물 획득 시스템
// ========================================

