// 직업 도감: 대장장이 광물 도감 / 농부 식재료 도감
// 발견 기준은 해당 아이템을 인벤토리에 처음 보유한 시점이다.
// ==========================================
const JOB_CATALOG_KEY = "job_catalog_v1";
const JOB_CATALOGS = {
  smith: {
    title: "광물 도감",
    entries: [
      ["minecraft:coal", "석탄"],
      ["minecraft:raw_iron", "철 원석"],
      ["minecraft:iron_ingot", "철 주괴"],
      ["minecraft:raw_copper", "구리 원석"],
      ["minecraft:copper_ingot", "구리 주괴"],
      ["minecraft:raw_gold", "금 원석"],
      ["minecraft:gold_ingot", "금 주괴"],
      ["minecraft:redstone", "레드스톤 가루"],
      ["minecraft:lapis_lazuli", "청금석"],
      ["minecraft:diamond", "다이아몬드"],
      ["minecraft:emerald", "에메랄드"],
      ["minecraft:quartz", "네더 석영"],
      ["minecraft:netherite_scrap", "네더라이트 파편"],
      ["minecraft:amethyst_shard", "자수정 조각"],
      ["minecraft:prismarine_crystals", "프리즈머린 수정"],
      ["minecraft:echo_shard", "메아리 조각"],
      ["rpg:magic_crystal", "마력 수정"],
      ["rpg:ancient_metal", "고대 광석"],
      ["rpg:sunstone", "태양석"],
      ["rpg:abyss_crystal", "심연 수정"],
      ["rpg:flame_stone", "화염석"],
      ["rpg:demon_metal", "마왕의 광석"],
      ["rpg:strong_soul_stone", "강혼석"],
      ["rpg:geothermal_crystal", "지열 결정"],
      ["rpg:ash_crystal", "재의 수정"]
    ]
  },
  farmer: {
    title: "식재료 도감",
    entries: [
      ["minecraft:wheat", "밀"],
      ["minecraft:carrot", "당근"],
      ["minecraft:potato", "감자"],
      ["minecraft:beetroot", "비트"],
      ["minecraft:beetroot_soup", "비트 수프"],
      ["minecraft:melon_slice", "수박 조각"],
      ["minecraft:pumpkin", "호박"],
      ["minecraft:sugar_cane", "사탕수수"],
      ["minecraft:cocoa_beans", "코코아 콩"],
      ["minecraft:nether_wart", "네더 사마귀"],
      ["minecraft:bamboo", "대나무"],
      ["minecraft:sweet_berries", "달콤한 열매"],
      ["minecraft:glow_berries", "발광 열매"],
      ["minecraft:apple", "사과"],
      ["minecraft:golden_apple", "황금 사과"],
      ["minecraft:brown_mushroom", "갈색 버섯"],
      ["minecraft:red_mushroom", "빨간 버섯"],
      ["minecraft:egg", "달걀"],
      ["minecraft:milk_bucket", "우유"],
      ["minecraft:honey_bottle", "꿀이 든 병"]
    ]
  }
};

function loadJobCatalogs() {
  try {
    const raw = world.getDynamicProperty(JOB_CATALOG_KEY);
    if (typeof raw === "string") return JSON.parse(raw);
  } catch {}
  return {};
}

function saveJobCatalogs(data) {
  try { world.setDynamicProperty(JOB_CATALOG_KEY, JSON.stringify(data)); } catch {}
}

function scanPlayerCatalog(player) {
  const job = getJob(player);
  const catalog = JOB_CATALOGS[job];
  if (!catalog) return;
  try {
    const inventory = player.getComponent("minecraft:inventory")?.container;
    if (!inventory) return;
    const all = loadJobCatalogs();
    if (!all[player.id]) all[player.id] = { smith: [], farmer: [] };
    if (!Array.isArray(all[player.id][job])) all[player.id][job] = [];
    const known = new Set(all[player.id][job]);
    let changed = false;
    for (let slot = 0; slot < inventory.size; slot++) {
      const item = inventory.getItem(slot);
      if (!item) continue;
      if (catalog.entries.some(([id]) => id === item.typeId) && !known.has(item.typeId)) {
        known.add(item.typeId);
        changed = true;
        player.sendMessage(`§e[${catalog.title}] §f새 항목을 발견했습니다: §a${catalog.entries.find(([id]) => id === item.typeId)?.[1] || item.typeId}`);
      }
    }
    if (changed) {
      all[player.id][job] = [...known];
      saveJobCatalogs(all);
    }
  } catch {}
}

function showJobCatalog(player) {
  const job = getJob(player);
  const catalog = JOB_CATALOGS[job];
  if (!catalog) {
    notify(player, "§c광물 도감은 대장장이, 식재료 도감은 농부만 열람할 수 있습니다.");
    return;
  }
  scanPlayerCatalog(player);
  const all = loadJobCatalogs();
  const discovered = new Set(all[player.id]?.[job] || []);
  const rows = catalog.entries.map(([id, name]) => {
    const found = discovered.has(id);
    return `${found ? "§a◆" : "§8◆"} ${found ? `§f${name}` : "§7???"}`;
  });
  const foundCount = catalog.entries.filter(([id]) => discovered.has(id)).length;
  const form = new ActionFormData()
    .title(`§l${catalog.title}`)
    .body(`§e발견: §f${foundCount} / ${catalog.entries.length}\n§7아이템을 처음 획득하면 도감에 자동으로 기록됩니다.\n\n${rows.join("\n")}`)
    .button("§7닫기");
  form.show(player).catch(() => {});
}

// 인벤토리 획득을 주기적으로 확인해 도감에 자동 등록
system.runInterval(() => {
  for (const player of world.getAllPlayers()) scanPlayerCatalog(player);
}, 40);

function showJobSelectMenu(player) {
  const currentJob = getJob(player);
  const currentText = currentJob
    ? `현재 직업: ${JOB_INFO[currentJob].color}${JOB_INFO[currentJob].name}§r`
    : "현재 직업: §7미선택§r";

  const form = new ActionFormData()
    .title("§l직업 선택 메뉴")
    .body(`${currentText}\n원하는 직업을 누르면 자세한 설명을 볼 수 있습니다.\n§c* 다른 플레이어가 이미 선택한 직업은 고를 수 없습니다.§r\n(언제든 §e종이 우클릭§r 시 다시 열림)`);

  for (const key of JOB_TAGS) {
    const info = JOB_INFO[key];
    const owner = getJobOwner(key, player);
    if (owner) {
      form.button(`§8[선택됨: ${owner.name}] ${key}\n§c이미 다른 플레이어가 선택함`);
    } else if (currentJob === key) {
      form.button(`${info.shortBtn} §f(내 직업)\n${info.shortDesc}`);
    } else {
      form.button(`${info.shortBtn}\n${info.shortDesc}`);
    }
  }

  // 성장 메뉴는 모든 직업에 제공하고, 도감은 해당 직업에만 제공한다.
  form.button("§e§l[성장] 내 직업 레벨 / 경험치\n§7직업별 능력과 다음 레벨 확인");
  if (currentJob === "smith" || currentJob === "farmer") {
    form.button(currentJob === "smith"
      ? "§6§l[도감] 광물 도감\n§7발견한 광물과 광석 기록"
      : "§a§l[도감] 식재료 도감\n§7발견한 식재료 기록");
  }

  form.button("§6§l[플레이어 거래] 1:1 아이템 교환");
  form.button("§a§l[마을 귀환] 중앙 광장으로 이동");
  const tradeMenuIndex = JOB_TAGS.length + 1 +
    ((currentJob === "smith" || currentJob === "farmer") ? 1 : 0);
  const townReturnIndex = tradeMenuIndex + 1;

  form.show(player).then((res) => {
    if (res.canceled) return;
    if (res.selection === tradeMenuIndex) {
      showStorageMenu(player);
      return;
    }
    if (res.selection === townReturnIndex) {
      teleportToTown(player);
      return;
    }
    if (res.selection === JOB_TAGS.length) {
      showJobProgressMenu(player);
      return;
    }
    if ((currentJob === "smith" || currentJob === "farmer") && res.selection === JOB_TAGS.length + 1) {
      showJobCatalog(player);
      return;
    }
    const selected = JOB_TAGS[res.selection];
    if (selected) {
      showJobDetailMenu(player, selected);
    }
  });
}


function showJobDetailMenu(player, jobKey) {
  const info = JOB_INFO[jobKey];
  if (!info) {
    player.sendMessage("§c[직업 메뉴] 올바르지 않은 직업입니다.");
    return;
  }

  const owner = getJobOwner(jobKey, player);
  const currentJob = getJob(player);
  const unavailable = !!owner;
  const form = new ActionFormData()
    .title(`${info.color}§l${info.name}`)
    .body(`${info.detail}\n\n§e요약: §f${info.summary}\n${unavailable
      ? `§c이미 ${owner.name}님이 선택한 직업입니다.`
      : currentJob === jobKey
        ? "§a현재 선택한 직업입니다."
        : "§e이 직업을 선택하시겠습니까?"}`)
    .button(unavailable ? "§8이미 선택된 직업" : currentJob === jobKey ? "§a현재 직업" : "§a이 직업 선택")
    .button("§7직업 목록으로 돌아가기");

  form.show(player).then((res) => {
    if (res.canceled) return;
    if (res.selection === 1) {
      showJobSelectMenu(player);
      return;
    }
    if (res.selection !== 0 || unavailable) return;
    if (setJob(player, jobKey)) {
      player.sendMessage("§e[안내] §f직업 선택이 완료되었습니다.");
    } else {
      showJobSelectMenu(player);
    }
  }).catch((error) => {
    console.warn(`[JobMenu] 직업 상세 메뉴 표시 실패: ${error}`);
  });
}

const PLAYER_PLACED_CROPS_KEY = "player_placed_crops_v1";
const MATURE_CROP_BREAKS = new Set();

function loadPlayerPlacedCrops() {
  try {
    const raw = world.getDynamicProperty(PLAYER_PLACED_CROPS_KEY);
    if (typeof raw === "string") return new Set(JSON.parse(raw));
  } catch {}
  return new Set();
}

function savePlayerPlacedCrops(data) {
  try {
    world.setDynamicProperty(
      PLAYER_PLACED_CROPS_KEY,
      JSON.stringify([...data])
    );
  } catch {}
}

function cropLocationKey(dimensionId, location) {
  return `${dimensionId}:${Math.floor(location.x)},${Math.floor(location.y)},${Math.floor(location.z)}`;
}

function isPlayerPlacedCrop(block) {
  const key = cropLocationKey(block.dimension.id, block.location);
  return loadPlayerPlacedCrops().has(key);
}

function isMatureCrop(block) {
  try {
    const id = block.typeId;

    // 플레이어가 설치한 호박과 수박은 제외
    if (id === "minecraft:pumpkin" || id === "minecraft:melon_block") {
      return !isPlayerPlacedCrop(block);
    }

    const states = block.permutation.getAllStates();

    if (typeof states.growth === "number") {
      const maxGrowth =
        id === "minecraft:beetroots" ||
        id === "minecraft:nether_wart" ? 3 : 7;

      return states.growth >= maxGrowth;
    }

    // 코코아는 age 2가 완전히 성장한 상태
    if (id === "minecraft:cocoa" && typeof states.age === "number") {
      return states.age >= 2;
    }

    // 사탕수수와 대나무는 위에 같은 블록이 없을 때만 수확 인정
    if (id === "minecraft:sugar_cane" || id === "minecraft:bamboo") {
      const above = block.dimension.getBlock({
        x: block.location.x,
        y: block.location.y + 1,
        z: block.location.z
      });

      return above?.typeId !== id;
    }
  } catch {}

  return false;
}
// 플레이어가 직접 설치한 호박·수박 위치를 월드에 저장
world.afterEvents.playerPlaceBlock.subscribe((event) => {
  const block = event.block;
  const id = block.typeId;

  if (id !== "minecraft:pumpkin" && id !== "minecraft:melon_block") return;

  const placedCrops = loadPlayerPlacedCrops();
  const key = cropLocationKey(block.dimension.id, block.location);

  placedCrops.add(key);
  savePlayerPlacedCrops(placedCrops);
});

// 첫 접속 및 사망 후 부활 시 직업 선택 종이가 없으면 다시 지급
function ensureJobPaper(player) {
  try {
    const inv = player.getComponent("minecraft:inventory")?.container;
    if (!inv) return;
    for (let i = 0; i < inv.size; i++) {
      if (inv.getItem(i)?.typeId === "minecraft:paper") return;
    }
    const leftover = inv.addItem(new ItemStack("minecraft:paper", 1));
    if (leftover) player.dimension.spawnItem(leftover, player.location);
    player.sendMessage("§e[안내]§f 직업 선택 종이를 지급했습니다. 종이를 사용하면 직업 메뉴를 열 수 있습니다.");
  } catch {}
}

world.afterEvents.playerSpawn.subscribe((event) => {
  const player = event.player;
  system.runTimeout(() => {
    ensureJobPaper(player);
    if (event.initialSpawn && !getJob(player)) showJobSelectMenu(player);
  }, 40);
});

// 종이 우클릭(사용)으로 직업 선택 메뉴 열기
world.afterEvents.itemUse.subscribe((event) => {
  if (event.itemStack?.typeId === "minecraft:paper") {
    const player = event.source;
    if (player && player.typeId === "minecraft:player") {
      showJobSelectMenu(player);
    }
  }
});

// 명령어:
// 관리자 태그 부여(월드 운영자만 실행):
// /tag <플레이어> add job_admin
// /scriptevent dungeon:spawn -> 일반 던전 생성(20% 확률로 중급 던전으로 강화 출현)
// /scriptevent job:menu
// /scriptevent job:catalog -> 직업 도감 열기 (대장장이/농부)
// 관리자 전용 테스트 명령어:
// /scriptevent job:level 10  -> 현재 직업 레벨을 10으로 설정 (최대 50)
// /scriptevent job:xp 500    -> 현재 직업에 경험치 500 추가
// /scriptevent job:reset     -> 현재 직업 경험치/레벨 초기화
//
// 테스트 명령어는 job_admin 태그가 있는 플레이어만 사용할 수 있습니다.
function isJobTestAdmin(player) {
  try {
    return player.hasTag("job_admin");
  } catch {
    return false;
  }
}
function totalXpForLevel(targetLevel) {
  let total = 0;
  for (let lv = 1; lv < targetLevel; lv++) total += xpForNextLevel(lv);
  return total;
}

function setJobLevelForTesting(player, targetLevel) {
  const job = getJob(player);
  if (!job) {
    player.sendMessage("§c[테스트] 먼저 직업을 선택해야 합니다.");
    return;
  }
  const level = Math.max(1, Math.min(MAX_JOB_LEVEL, Math.floor(targetLevel)));
  const all = loadAllJobProgress();
  if (!all[player.id]) all[player.id] = {};
  const xp = totalXpForLevel(level);
  all[player.id][job] = { xp, level };
  saveAllJobProgress(all);
  player.sendMessage(`§a[테스트] ${JOB_INFO[job].name} 레벨을 §eLv.${level}§a(으)로 설정했습니다. (누적 ${xp} EXP)`);
}

function resetJobProgressForTesting(player) {
  const job = getJob(player);
  if (!job) {
    player.sendMessage("§c[테스트] 먼저 직업을 선택해야 합니다.");
    return;
  }
  const all = loadAllJobProgress();
  if (!all[player.id]) all[player.id] = {};
  all[player.id][job] = { xp: 0, level: 1 };
  saveAllJobProgress(all);
  player.sendMessage(`§e[테스트] ${JOB_INFO[job].name} 진행도를 Lv.1 / 0 EXP로 초기화했습니다.`);
}

// ==========================================
