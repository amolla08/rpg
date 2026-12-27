import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
world.afterEvents.worldLoad.subscribe(() => {
  world.gameRules.keepInventory = true;
});

const JOB_TAGS = ["miner", "farmer", "smith", "explorer"];

const JOB_INFO = {
  miner: {
    name: "광부 (miner)",
    color: "§b",
    shortBtn: "§b광부 (miner)",
    shortDesc: "§7광석 채굴 / 성급함·야간 투시",
    summary: "광석 채굴 전용 | 레벨에 따라 채굴 능력 성장",
    detail:
      "§b§l[광부 - Miner]§r\n\n" +
      "§f● §e전용 권한:§f 모든 광석 블록 채굴 (석탄·철·구리·금·레드스톤·청금석·다이아·에메랄드·네더 금/석영·고대 잔해)\n" +
      "§f● §a성장:§f 광석 채굴로 경험치 획득, 레벨에 따라 채굴 능력 강화\n" +
      "§f● §c제한 사항:§f 농작물 수확, 주민 거래, 작업 블록 사용 불가"
  },
  farmer: {
    name: "농부 (farmer)",
    color: "§a",
    shortBtn: "§a농부 (farmer)",
    shortDesc: "§7농사·거래 / 재생·추가 수확",
    summary: "농작물 수확·주민 거래 전용 | 레벨에 따라 수확·특별 거래 성장",
    detail:
      "§a§l[농부 - Farmer]§r\n\n" +
      "§f● §e전용 권한:§f 농작물 수확, 주민 및 떠돌이 상인 거래\n" +
      "§f● §a성장:§f 작물 수확 경험치, 추가 수확 확률 증가 (고레벨 주민 특별 거래는 후속 추가)\n" +
      "§f● §c제한 사항:§f 광석 채굴, 작업 블록 사용 불가"
  },
  smith: {
    name: "대장장이 (smith)",
    color: "§6",
    shortBtn: "§6대장장이 (smith)",
    shortDesc: "§7제작·제련·수리·인챈트 / 용암 피해 감소",
    summary: "작업 블록 사용 전용 | 실제 제작·제련·수리·인챈트 성공 시 경험치 획득",
    detail:
      "§6§l[대장장이 - Smith]§r\n\n" +
      "§f● §e전용 권한:§f 제작대·화로·용광로·훈연기·모루·인챈트 테이블·숫돌·대장장이 작업대 사용\n" +
      "§f● §a성장:§f 실제 제작·제련·수리·인챈트 성공 시 경험치 획득, 레벨에 따라 용암 피해 감소 및 인챈트 숙련 강화\n" +
      "§f● §c제한 사항:§f 광석 채굴, 농작물 수확, 주민 거래 불가"
  },
  explorer: {
    name: "탐험가 (explorer)",
    color: "§d",
    shortBtn: "§d탐험가 (explorer)",
    shortDesc: "§7전투·탐험 / 신속·힘·점프 강화",
    summary: "전투·탐험 전담 | 레벨에 따라 탐험 능력 성장",
    detail:
      "§d§l[탐험가 - Explorer]§r\n\n" +
      "§f● §e전용 권한:§f 뛰어난 기동력과 전투력으로 구조물·네더·엔드 탐색 전담\n" +
      "§f● §a성장:§f 몬스터 처치·장거리 탐험 경험치, 이동 및 전투 능력 강화\n" +
      "§f● §c제한 사항:§f 광석 채굴, 농작물 수확, 주민 거래, 작업 블록 사용 불가"
  }
};

const STORAGE_CHANNELS = {
  smith_explorer: {
    key: "storage_smith_explorer",
    title: "§6대장장이 §f<-> §d탐험가 거래소",
    members: ["smith", "explorer"],
    desc: "§6대장장이§f와 §d탐험가§f가 직업 간 물품 교환을 위해 함께 이용합니다."
  },
  smith_miner: {
    key: "storage_smith_miner",
    title: "§6대장장이 §f<-> §b광부 거래소",
    members: ["smith", "miner"],
    desc: "§6대장장이§f와 §b광부§f가 직업 간 물품 교환을 위해 함께 이용합니다."
  },
  smith_farmer: {
    key: "storage_smith_farmer",
    title: "§6대장장이 §f<-> §a농부 거래소",
    members: ["smith", "farmer"],
    desc: "§6대장장이§f와 §a농부§f가 직업 간 물품 교환을 위해 함께 이용합니다."
  },
  miner_explorer: {
    key: "storage_miner_explorer",
    title: "§b광부 §f<-> §d탐험가 거래소",
    members: ["miner", "explorer"],
    desc: "§b광부§f와 §d탐험가§f가 직업 간 물품 교환을 위해 함께 이용합니다."
  },
  miner_farmer: {
    key: "storage_miner_farmer",
    title: "§b광부 §f<-> §a농부 거래소",
    members: ["miner", "farmer"],
    desc: "§b광부§f와 §a농부§f가 직업 간 물품 교환을 위해 함께 이용합니다."
  },
  farmer_explorer: {
    key: "storage_farmer_explorer",
    title: "§a농부 §f<-> §d탐험가 거래소",
    members: ["farmer", "explorer"],
    desc: "§a농부§f와 §d탐험가§f가 물품을 교환하는 직업 연계 거래 공간입니다."
  }
};

const ORE_BLOCKS = new Set([
  "minecraft:coal_ore",
  "minecraft:deepslate_coal_ore",
  "minecraft:iron_ore",
  "minecraft:deepslate_iron_ore",
  "minecraft:copper_ore",
  "minecraft:deepslate_copper_ore",
  "minecraft:gold_ore",
  "minecraft:deepslate_gold_ore",
  "minecraft:redstone_ore",
  "minecraft:deepslate_redstone_ore",
  "minecraft:lapis_ore",
  "minecraft:deepslate_lapis_ore",
  "minecraft:diamond_ore",
  "minecraft:deepslate_diamond_ore",
  "minecraft:emerald_ore",
  "minecraft:deepslate_emerald_ore",
  "minecraft:nether_gold_ore",
  "minecraft:nether_quartz_ore",
  "minecraft:ancient_debris",
  "rpg:magic_crystal_ore",
  "rpg:ancient_ore",
  "rpg:sunstone_ore",
  "rpg:abyss_crystal_ore",
  "rpg:flame_stone_ore",
  "rpg:demon_ore"
]);

const CROP_BLOCKS = new Set([
  "minecraft:wheat",
  "minecraft:carrots",
  "minecraft:potatoes",
  "minecraft:beetroots",
  "minecraft:nether_wart",
  "minecraft:melon_block",
  "minecraft:pumpkin",
  "minecraft:sugar_cane",
  "minecraft:cocoa",
  "minecraft:bamboo"
]);

// ========================================
// 광부 일반 광물 추가 획득 시스템
// ========================================

const MINER_EXTRA_DROPS = {
  "minecraft:coal_ore": "minecraft:coal",
  "minecraft:deepslate_coal_ore": "minecraft:coal",

  "minecraft:iron_ore": "minecraft:raw_iron",
  "minecraft:deepslate_iron_ore": "minecraft:raw_iron",

  "minecraft:copper_ore": "minecraft:raw_copper",
  "minecraft:deepslate_copper_ore": "minecraft:raw_copper",

  "minecraft:gold_ore": "minecraft:raw_gold",
  "minecraft:deepslate_gold_ore": "minecraft:raw_gold",

  "minecraft:redstone_ore": "minecraft:redstone",
  "minecraft:deepslate_redstone_ore": "minecraft:redstone",

  "minecraft:lapis_ore": "minecraft:lapis_lazuli",
  "minecraft:deepslate_lapis_ore": "minecraft:lapis_lazuli",

  "minecraft:diamond_ore": "minecraft:diamond",
  "minecraft:deepslate_diamond_ore": "minecraft:diamond",

  "minecraft:emerald_ore": "minecraft:emerald",
  "minecraft:deepslate_emerald_ore": "minecraft:emerald",

  "minecraft:nether_gold_ore": "minecraft:gold_nugget",
  "minecraft:nether_quartz_ore": "minecraft:quartz",

  "minecraft:ancient_debris": "minecraft:ancient_debris"
};

// 광부 일반 광물 추가 획득 확률
function getMinerExtraDropChance(level) {
  if (level >= 50) return 0.20;
  if (level >= 45) return 0.15;
  if (level >= 15) return 0.10;
  if (level >= 5) return 0.05;

  return 0;
}

// 광부 일반 광물 추가 획득
function tryMinerExtraDrop(player, brokenId, dimension, location) {
  const job = getJob(player);

  if (job !== "miner") return;

  const level = getJobLevel(player, "miner");
  const dropItem = MINER_EXTRA_DROPS[brokenId];

  if (!dropItem) return;

  const chance = getMinerExtraDropChance(level);

  if (chance <= 0 || Math.random() >= chance) return;

  // 성공 시 1~2개 추가 획득
  const amount = Math.random() < 0.5 ? 1 : 2;

  system.run(() => {
    try {
      dimension.spawnItem(
        new ItemStack(dropItem, amount),
        location
      );

      player.onScreenDisplay.setActionBar(
        `§a[광부 행운] 추가 광물 +${amount}!`
      );
    } catch (error) {
      console.warn(`[MinerExtraDrop] 오류: ${error}`);
    }
  });
}
const CROP_BONUS_DROPS = {
  "minecraft:wheat": "minecraft:wheat",
  "minecraft:carrots": "minecraft:carrot",
  "minecraft:potatoes": "minecraft:potato",
  "minecraft:beetroots": "minecraft:beetroot",
  "minecraft:nether_wart": "minecraft:nether_wart",
  "minecraft:melon_block": "minecraft:melon_slice",
  "minecraft:pumpkin": "minecraft:pumpkin",
  "minecraft:sugar_cane": "minecraft:sugar_cane",
  "minecraft:cocoa": "minecraft:cocoa_beans",
  "minecraft:bamboo": "minecraft:bamboo"
};

const WORKSTATION_BLOCKS = new Set([
  "minecraft:crafting_table",
  "minecraft:furnace",
  "minecraft:lit_furnace",
  "minecraft:blast_furnace",
  "minecraft:lit_blast_furnace",
  "minecraft:smoker",
  "minecraft:lit_smoker",
  "minecraft:anvil",
  "minecraft:chipped_anvil",
  "minecraft:damaged_anvil",
  "minecraft:enchanting_table",
  "minecraft:grindstone",
  "minecraft:smithing_table"
]);

const TRADER_ENTITIES = new Set([
  "minecraft:villager",
  "minecraft:villager_v2",
  "minecraft:wandering_trader"
]);

function notify(player, message) {
  system.run(() => {
    try {
      player.onScreenDisplay.setActionBar(message);
    } catch {}
  });
}

function getJob(player) {
  for (const tag of JOB_TAGS) {
    if (player.hasTag(tag)) return tag;
  }
  return null;
}

// ==========================================
// 직업 경험치 / 레벨 시스템 (월드 저장)
// 레벨 50 최대, 직업별 경험치는 별도 저장
// ==========================================
const JOB_PROGRESS_KEY = "job_progress_v1";
const MAX_JOB_LEVEL = 50;
const EXPLORER_TRACK = new Map();
const NAME_TAG_CACHE = new Map();

// 닉네임 옆에 직업과 현재 직업 레벨 표시
function updateJobNameTags() {
  for (const player of world.getAllPlayers()) {
    try {
      const job = getJob(player);
      const displayName = job
        ? `§f${player.name} §8| ${JOB_INFO[job].color}${JOB_INFO[job].name.split(" ")[0]} Lv.${getJobLevel(player, job)}`
        : player.name;
      if (NAME_TAG_CACHE.get(player.id) !== displayName) {
        player.nameTag = displayName;
        NAME_TAG_CACHE.set(player.id, displayName);
      }
    } catch {}
  }
}


function loadAllJobProgress() {
  try {
    const raw = world.getDynamicProperty(JOB_PROGRESS_KEY);
    if (typeof raw === "string") return JSON.parse(raw);
  } catch {}
  return {};
}

function saveAllJobProgress(data) {
  try { world.setDynamicProperty(JOB_PROGRESS_KEY, JSON.stringify(data)); } catch {}
}

function getJobProgress(player, job = getJob(player)) {
  const all = loadAllJobProgress();
  const saved = all[player.id] || {};
  const entry = job ? saved[job] : null;
  if (!entry || typeof entry.xp !== "number") return { xp: 0, level: 1 };
  const xp = Math.max(0, entry.xp);
  // 저장된 레벨 값보다 누적 경험치를 기준으로 계산해 구버전 데이터도 안전하게 이어간다.
  return { ...entry, xp, level: getLevelFromXp(xp) };
}

function xpForNextLevel(level) {
  // Lv.1→2: 100 EXP, 이후 레벨마다 요구량 50씩 증가
  return 100 + (level - 1) * 50;
}

function getLevelFromXp(totalXp) {
  let level = 1;
  let remaining = Math.max(0, totalXp);
  while (level < MAX_JOB_LEVEL) {
    const need = xpForNextLevel(level);
    if (remaining < need) break;
    remaining -= need;
    level++;
  }
  return level;
}

function addJobXp(player, amount, reason) {
  const job = getJob(player);
  if (!job || amount <= 0) return;

  const all = loadAllJobProgress();
  if (!all[player.id]) all[player.id] = {};

  const old = all[player.id][job] || { xp: 0, level: 1 };

  const oldXp = Math.max(0, Number(old.xp) || 0);
  const oldLevel = getLevelFromXp(oldXp);

  if (oldLevel >= MAX_JOB_LEVEL) return;

  old.xp = oldXp + amount;
  old.level = getLevelFromXp(old.xp);

  all[player.id][job] = old;
  saveAllJobProgress(all);

  notify(player, `§e+${amount} EXP §7(${reason}) §fLv.${old.level}`);

  if (old.level > oldLevel) {
    player.sendMessage(
      `§l§6[직업 레벨 업!]§r ${JOB_INFO[job].color}${JOB_INFO[job].name} §fLv.${oldLevel} → §eLv.${old.level}§f 달성!`
    );

    notify(player, `§6★ 직업 레벨 업! Lv.${old.level} ★`);

    // 대장장이가 Lv.25에 도달한 순간, 해당 플레이어에게 한 번만 표시
    if (job === "smith" && oldLevel < 25 && old.level >= 25) {
      try {
        player.onScreenDisplay.setActionBar("§c화산의 부름이 들린다...");
      } catch {}
    }

    // 5레벨 단위 특성 해금 알림
    const firstMilestone = Math.floor(oldLevel / 5) * 5 + 5;

    for (
      let milestone = firstMilestone;
      milestone <= old.level;
      milestone += 5
    ) {
      const perkName = getJobMilestoneLabel(job, milestone);

      player.sendMessage(
        `§l§d[직업 특성 해금!]§r §fLv.${milestone} §e${perkName}`
      );
    }
  }
}

function getJobLevel(player, job = getJob(player)) {
  return job ? getJobProgress(player, job).level : 1;
}

function getJobLevelPerks(job, level) {
  const perks = {
    miner: [
      [1, "기본 채굴 숙련"],
      [5, "광물 추가 획득 확률 증가 I"],
      [10, "야간 투시 해금"],
      [15, "광물 추가 획득 확률 증가 II"],
      [20, "채굴 속도 +3%"],
      [25, "광물 탐지 해금"],
      [30, "희귀 광물 추가 획득 해금"],
      [35, "채굴 속도 추가 +3%"],
      [40, "광물 탐지 강화"],
      [45, "일반 광물 추가 획득 강화"],
      [50, "광부의 정점: 채굴 능력 최종 강화"]
    ],

    farmer: [
      [1, "기본 농사 숙련: 10초마다 체력 0.5하트 회복"],
      [5, "생명의 손길 I: 회복량 +0.25하트"],
      [10, "풍요 I: 추가 수확 확률 5%"],
      [15, "생명의 손길 II: 회복량 +0.25하트"],
      [20, "특수 요리 제작 I"],
      [25, "특수 요리 제작 II"],
      [30, "특수 요리 제작 III"],
      [35, "풍요 II: 추가 수확 10% / 작물 성장 속도 +15%"],
      [40, "특수 요리 제작 IV"],
      [45, "특수 요리 제작 V"],
      [50, "풍요의 정점: 추가 수확 20% / 작물 성장 속도 +30%"]
    ],

    smith: [
      [1, "기본 장비 제작 숙련"],
      [5, "정교한 인챈트 I: 고급 이상 품질 확률 증가"],
      [10, "용암 피해 감소 I: 10%"],
      [15, "인챈트 숙련 I: 추가 인챈트 확률 증가"],
      [20, "장비 수리 기술"],
      [25, "특수 장비 제작 레시피 해금"],
      [30, "희귀 인챈트: 희귀 등급 확률 증가"],
      [35, "인챈트 숙련 II: 추가 인챈트 확률 강화"],
      [40, "용암 피해 감소 II: 추가 10%"],
      [45, "장비 제작 숙련"],
      [50, "전설의 대장장이"]
    ],

    explorer: [
      [1, "기본 탐험 숙련"],
      [5, "도약 숙련 I: 점프 강화 I"],
      [10, "전투 숙련 I: 힘 I"],
      [15, "특수 건축물 발견 보조 I"],
      [20, "도약 숙련 II: 점프 강화 II"],
      [25, "전투 숙련 II: 힘 II"],
      [30, "특수 건축물 발견 보조 II"],
      [35, "전투 숙련 III: 힘 III"],
      [40, "특수 건축물 발견 보조 III"],
      [45, "유물 감정"],
      [50, "고대의 지식: 탐험가 최종 특성"]
    ]
  };

  const unlocked = (perks[job] || [])
    .filter(([lv]) => level >= lv)
    .map(([, label]) => label);

  return unlocked.length
    ? unlocked[unlocked.length - 1]
    : "기본 직업 능력";
}
function getJobMilestoneLabel(job, milestone) {
  const rows = {
    miner: {
      1: "기본 채굴 숙련",
      5: "일반 광물 추가 획득 확률 증가 I",
      10: "야간 투시 해금",
      15: "일반 광물 추가 획득 확률 증가 II",
      20: "채굴 속도 +3%",
      25: "광물 탐지 해금",
      30: "희귀 광물 추가 획득 해금",
      35: "채굴 속도 추가 +3%",
      40: "광물 탐지 강화",
      45: "일반 광물 추가 획득 강화",
      50: "광부의 정점"
    },

    farmer: {
      1: "기본 재생 능력",
      5: "재생량 +0.25하트",
      10: "추가 수확 확률 5%",
      15: "재생량 추가 +0.25하트",
      20: "특수 요리 I",
      25: "특수 요리 II",
      30: "특수 요리 III",
      35: "추가 수확 확률 10% · 작물 성장 속도 +15%",
      40: "특수 요리 IV",
      45: "특수 요리 V",
      50: "추가 수확 확률 20% · 작물 성장 속도 +30%"
    },

    smith: {
      1: "기본 장비 제작 숙련",
      5: "고급 이상 인챈트 확률 증가",
      10: "용암 피해 10% 감소",
      15: "추가 인챈트 확률 증가 I",
      20: "장비 수리 기술",
      25: "특수 장비 제작 레시피 해금",
      30: "희귀 인챈트 확률 증가",
      35: "추가 인챈트 확률 증가 II",
      40: "용암 피해 추가 10% 감소",
      45: "장비 제작 숙련",
      50: "전설의 대장장이"
    },

    explorer: {
      1: "기본 탐험 숙련",
      5: "점프 강화 I",
      10: "힘 I",
      15: "특수 건축물 발견 보조 I",
      20: "점프 강화 II",
      25: "힘 II",
      30: "특수 건축물 발견 보조 II",
      35: "힘 III",
      40: "특수 건축물 발견 보조 III",
      45: "유물 감정",
      50: "고대의 지식"
    }
  };

  return rows[job]?.[milestone] || "기본 직업 능력";
}

function showJobProgressMenu(player) {
  const job = getJob(player);
  if (!job) {
    notify(player, "§c먼저 직업을 선택해야 합니다.");
    showJobSelectMenu(player);
    return;
  }
  const p = getJobProgress(player, job);
  const level = p.level || getLevelFromXp(p.xp || 0);
  const next = level >= MAX_JOB_LEVEL ? 0 : xpForNextLevel(level);
  const currentProgress = level >= MAX_JOB_LEVEL ? 0 : (p.xp || 0) - (() => {
    let total = 0; for (let lv = 1; lv < level; lv++) total += xpForNextLevel(lv); return total;
  })();
  const jobActions = {
    miner: "광석 블록을 직접 채굴하면 경험치를 얻습니다. (광석당 5 EXP)",
    farmer: "다 자란 작물을 직접 수확하면 경험치를 얻습니다. (수확당 3 EXP)",
    smith: "제작·제련·수리·인챈트 결과가 실제로 완성되면 경험치를 얻습니다. 작업대 화면을 여는 것만으로는 경험치를 얻지 않습니다.",
    explorer: "몬스터 처치(일반 1~12 EXP, 강한 몬스터는 더 많이)와 100블록 이동으로 경험치를 얻습니다. 탐험가는 처치 경험치 50% 추가."
  };
  const milestoneRows = [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map((milestone) => {
    const unlocked = level >= milestone;
    const label = getJobMilestoneLabel(job, milestone);
    return `${unlocked ? "§a✓" : "§8○"} §fLv.${milestone}: ${unlocked ? label : "???"}`;
  }).join("\n");
  const form = new ActionFormData()
    .title("§l직업 성장 정보")
    .body(`${JOB_INFO[job].color}${JOB_INFO[job].name}§r

§e현재 레벨: §fLv.${level} / ${MAX_JOB_LEVEL}
§e누적 경험치: §f${p.xp || 0} EXP
§e다음 레벨: §f${level >= MAX_JOB_LEVEL ? "최고 레벨" : `${currentProgress} / ${next} EXP`}

§a성장 척도
${milestoneRows}

§b경험치 획득 방법
§f${jobActions[job]}`)
    .button("§7닫기");
  form.show(player).catch(() => {});
}

function removeJobXp(player, amount, reason) {
  const job = getJob(player);
  if (!job || amount <= 0) return;
  const all = loadAllJobProgress();
  if (!all[player.id]) all[player.id] = {};
  const old = all[player.id][job] || { xp: 0, level: 1 };
  const before = Math.max(0, Number(old.xp) || 0);
  const beforeLevel = getLevelFromXp(before);
  old.xp = Math.max(0, before - amount);
  old.level = getLevelFromXp(old.xp);
  all[player.id][job] = old;
  saveAllJobProgress(all);
  const lostLevels = beforeLevel - old.level;
  player.sendMessage(`§c[사망 페널티] ${reason}: -${Math.min(amount, before)} EXP${lostLevels > 0 ? ` · 레벨 ${beforeLevel} → ${old.level}` : ""}`);
}


// 현재 다른 플레이어가 해당 직업을 가지고 있는지 확인
function getJobOwner(jobKey, excludePlayer) {
  for (const p of world.getAllPlayers()) {
    if (excludePlayer && p.id === excludePlayer.id) continue;
    if (p.hasTag(jobKey)) return p;
  }
  return null;
}

function setJob(player, newJob) {
  const owner = getJobOwner(newJob, player);
  if (owner) {
    player.sendMessage(`§c[선택 불가] §f${JOB_INFO[newJob].name} 직업은 이미 §e${owner.name}§f님이 선택했습니다!`);
    notify(player, `§c이미 선택된 직업입니다 (${owner.name})`);
    return false;
  }

  for (const tag of JOB_TAGS) {
    if (player.hasTag(tag)) player.removeTag(tag);
  }
  player.addTag(newJob);
  if (typeof grantStartingTownMoney === "function") grantStartingTownMoney(player);
  const info = JOB_INFO[newJob];
  player.sendMessage(`§l[직업 선택 완료]§r ${info.color}${info.name}§r 직업을 선택했습니다! (${info.summary})`);
  notify(player, `${info.color}${info.name}§f 선택 완료!`);
  return true;
}

// ==========================================
// ==========================================
// 직업 연계 거래소 (6개 채널, 채널당 거래 슬롯 1개)
// 거래 등록자는 아이템을 슬롯에 예치하고, 상대 직업 플레이어가 내용을 확인한 뒤 수락한다.
// 수락 전에는 아이템이 지급되지 않으며, 등록자는 언제든 취소해 돌려받을 수 있다.
// ==========================================

const TRADE_PAGE_SIZE = 12;

function getAccessibleChannels(job) {
  if (!job) return [];
  return Object.keys(STORAGE_CHANNELS).filter((key) =>
    STORAGE_CHANNELS[key].members.includes(job)
  );
}

function canAccessChannel(job, channelKey) {
  const channel = STORAGE_CHANNELS[channelKey];
  return Boolean(channel && job && channel.members.includes(job));
}

function getTradeOfferKey(channelKey) {
  const channel = STORAGE_CHANNELS[channelKey];
  return channel ? `${channel.key}_offer_v2` : null;
}

function loadTradeOffer(channelKey) {
  const key = getTradeOfferKey(channelKey);
  if (!key) return null;
  try {
    const raw = world.getDynamicProperty(key);
    if (typeof raw !== "string" || !raw) return null;
    const offer = JSON.parse(raw);
    if (
      !offer ||
      typeof offer.typeId !== "string" ||
      !Number.isInteger(offer.amount) ||
      offer.amount < 1 ||
      typeof offer.ownerId !== "string"
    ) return null;
    return offer;
  } catch {
    return null;
  }
}

function saveTradeOffer(channelKey, offer) {
  const key = getTradeOfferKey(channelKey);
  if (!key) return false;
  try {
    if (offer) world.setDynamicProperty(key, JSON.stringify(offer));
    else world.setDynamicProperty(key, undefined);
    return true;
  } catch (error) {
    console.warn(`[직업 거래소] 거래 정보 저장 실패(${channelKey}): ${error}`);
    return false;
  }
}

function formatTradeItemName(typeId, nameTag) {
  if (nameTag) return nameTag;
  const clean = typeId.replace("minecraft:", "").replaceAll("_", " ");
  return clean.replace(/\b\w/g, (c) => c.toUpperCase());
}

function getPlayerInventory(player) {
  return player.getComponent("minecraft:inventory")?.container;
}

// 보수적으로 빈 슬롯만 계산해 수락/취소 시 아이템 일부 지급을 방지한다.
function hasRoomForTradeStack(container, typeId, amount) {
  if (!container) return false;
  try {
    const maxAmount = Math.max(1, new ItemStack(typeId, 1).maxAmount || 64);
    let emptySlots = 0;
    for (let i = 0; i < container.size; i++) {
      if (!container.getItem(i)) emptySlots++;
    }
    return emptySlots * maxAmount >= amount;
  } catch {
    return false;
  }
}

function giveTradeStack(player, offer) {
  const inventory = getPlayerInventory(player);
  if (!inventory || !hasRoomForTradeStack(inventory, offer.typeId, offer.amount)) {
    notify(player, "§c인벤토리 공간이 부족합니다. 빈 슬롯을 확보한 뒤 다시 시도하세요.");
    return false;
  }

  try {
    const stack = new ItemStack(offer.typeId, offer.amount);
    if (offer.nameTag) stack.nameTag = offer.nameTag;
    const leftover = inventory.addItem(stack);
    if (leftover) {
      // 예상치 못한 잔여분이 생기면 거래를 완료 처리하지 않는다.
      // 빈 슬롯 기준 사전 검사로 정상 환경에서는 발생하지 않아야 한다.
      notify(player, "§c아이템 지급을 완료하지 못했습니다. 거래는 유지됩니다.");
      return false;
    }
    return true;
  } catch (error) {
    console.warn(`[직업 거래소] 아이템 지급 실패: ${error}`);
    notify(player, "§c아이템 지급 중 오류가 발생했습니다. 거래는 유지됩니다.");
    return false;
  }
}

function showStorageMenu(player) {
  const job = getJob(player);
  const channels = getAccessibleChannels(job);

  if (channels.length === 0) {
    notify(player, "§c직업을 먼저 선택해야 직업 연계 거래소를 이용할 수 있습니다.");
    showJobSelectMenu(player);
    return;
  }

  const form = new ActionFormData()
    .title("§6§l직업 연계 거래소")
    .body("함께 이용할 수 있는 직업 거래소를 선택하세요. 각 거래소에는 거래 슬롯이 하나 있습니다.");

  for (const key of channels) {
    const channel = STORAGE_CHANNELS[key];
    const offer = loadTradeOffer(key);
    form.button(`${channel.title}\n${offer ? "§e거래 등록됨" : "§7비어 있음"}`);
  }
  form.button("§7뒤로 가기");

  form.show(player).then((result) => {
    if (result.canceled) return;
    if (result.selection >= channels.length) {
      showJobSelectMenu(player);
      return;
    }
    showTradeChannelMenu(player, channels[result.selection]);
  });
}

function showTradeChannelMenu(player, channelKey) {
  const job = getJob(player);
  if (!canAccessChannel(job, channelKey)) {
    notify(player, "§c이 거래소에 접근할 권한이 없습니다.");
    return;
  }

  const channel = STORAGE_CHANNELS[channelKey];
  const offer = loadTradeOffer(channelKey);
  const isProcessing = offer && offer.status === "processing";
  const isOwner = offer && offer.ownerId === player.id;
  const isCounterpart = offer && offer.ownerJob !== job;

  const body = isProcessing
    ? `${channel.desc}\n\n§e거래 처리 중입니다. 잠시 후 다시 확인하세요.`
    : offer
    ? `${channel.desc}\n\n§f등록 물품: §e${formatTradeItemName(offer.typeId, offer.nameTag)}\n§f수량: §e${offer.amount}개\n§f등록자: §e${offer.ownerName || "알 수 없음"}\n\n${isOwner ? "§a내가 등록한 거래입니다." : isCounterpart ? "§7내용을 확인하고 수락할 수 있습니다." : "§7같은 직업은 등록된 거래를 수락할 수 없습니다."}`
    : `${channel.desc}\n\n§7현재 등록된 거래가 없습니다.`;

  const form = new ActionFormData().title(channel.title).body(body);

  if (!offer) {
    form.button("§a[거래 등록] 아이템 올리기");
  } else if (!isProcessing && isOwner) {
    form.button("§c[거래 취소] 아이템 돌려받기");
  } else if (!isProcessing && isCounterpart) {
    form.button("§b[거래 수락] 아이템 받기");
  }

  form.button("§7거래소 목록으로");

  form.show(player).then((result) => {
    if (result.canceled) return;
      if (!offer && result.selection === 0) {
      showTradeDepositMenu(player, channelKey);
      return;
    }
    if (offer && !isProcessing && isOwner && result.selection === 0) {
      cancelTradeOffer(player, channelKey);
      return;
    }
    if (offer && !isProcessing && isCounterpart && result.selection === 0) {
      acceptTradeOffer(player, channelKey);
      return;
    }
    showStorageMenu(player);
  });
}

function showTradeDepositMenu(player, channelKey, page = 0) {
  const job = getJob(player);
  if (!canAccessChannel(job, channelKey)) {
    notify(player, "§c이 거래소에 물품을 등록할 권한이 없습니다.");
    return;
  }
  if (loadTradeOffer(channelKey)) {
    notify(player, "§c이미 등록된 거래가 있습니다.");
    showTradeChannelMenu(player, channelKey);
    return;
  }

  const inventory = getPlayerInventory(player);
  if (!inventory) return;

  const slots = [];
  for (let slot = 0; slot < inventory.size; slot++) {
    const item = inventory.getItem(slot);
    if (!item) continue;
    slots.push({
      slot,
      typeId: item.typeId,
      amount: item.amount,
      nameTag: item.nameTag || ""
    });
  }

  const pageCount = Math.max(1, Math.ceil(slots.length / TRADE_PAGE_SIZE));
  const safePage = Math.max(0, Math.min(page, pageCount - 1));
  const visible = slots.slice(safePage * TRADE_PAGE_SIZE, (safePage + 1) * TRADE_PAGE_SIZE);
  const form = new ActionFormData()
    .title("§a거래 물품 등록")
    .body(`거래소에 올릴 아이템을 선택하세요.\n§e${slots.length}개 슬롯 · ${safePage + 1}/${pageCount} 페이지`);

  for (const entry of visible) {
    form.button(`§f${formatTradeItemName(entry.typeId, entry.nameTag)}\n§a보유: ${entry.amount}개`);
  }
  if (safePage > 0) form.button("§b← 이전 페이지");
  if (safePage < pageCount - 1) form.button("§b다음 페이지 →");
  form.button("§7취소");

  form.show(player).then((result) => {
    if (result.canceled) return;
    let navIndex = visible.length;
    if (safePage > 0) {
      if (result.selection === navIndex) {
        showTradeDepositMenu(player, channelKey, safePage - 1);
        return;
      }
      navIndex++;
    }
    if (safePage < pageCount - 1) {
      if (result.selection === navIndex) {
        showTradeDepositMenu(player, channelKey, safePage + 1);
        return;
      }
      navIndex++;
    }
    if (result.selection === navIndex) {
      showTradeChannelMenu(player, channelKey);
      return;
    }
    if (result.selection < 0 || result.selection >= visible.length) return;

    const selected = visible[result.selection];
    const current = inventory.getItem(selected.slot);
    if (!current || current.typeId !== selected.typeId || current.amount !== selected.amount) {
      notify(player, "§c인벤토리 내용이 변경되었습니다. 다시 선택하세요.");
      showTradeDepositMenu(player, channelKey, safePage);
      return;
    }

    const amountForm = new ActionFormData()
      .title("§a등록 수량 선택")
      .body(`§f${formatTradeItemName(current.typeId, current.nameTag)}\n§7보유 수량: ${current.amount}개`)
      .button("§a1개 등록")
      .button(`§a전체 등록 (${current.amount}개)`)
      .button("§7취소");

    amountForm.show(player).then((amountResult) => {
      if (amountResult.canceled || amountResult.selection === 2) {
        showTradeDepositMenu(player, channelKey, safePage);
        return;
      }

      if (loadTradeOffer(channelKey)) {
        notify(player, "§c다른 플레이어가 먼저 거래를 등록했습니다.");
        showTradeChannelMenu(player, channelKey);
        return;
      }

      const fresh = inventory.getItem(selected.slot);
      if (!fresh || fresh.typeId !== selected.typeId || fresh.amount !== selected.amount) {
        notify(player, "§c인벤토리 내용이 변경되었습니다. 다시 시도하세요.");
        showTradeDepositMenu(player, channelKey, safePage);
        return;
      }

      const amount = amountResult.selection === 0 ? 1 : fresh.amount;
      const offer = {
        typeId: fresh.typeId,
        amount,
        nameTag: fresh.nameTag || "",
        ownerId: player.id,
        ownerName: player.name,
        ownerJob: job,
        createdAt: Date.now()
      };

      // 먼저 거래 데이터를 저장하고, 성공한 경우에만 인벤토리에서 예치한다.
      if (!saveTradeOffer(channelKey, offer)) {
        notify(player, "§c거래 등록에 실패했습니다. 아이템은 인벤토리에 남아 있습니다.");
        return;
      }

      try {
        if (amount >= fresh.amount) inventory.setItem(selected.slot, undefined);
        else {
          fresh.amount -= amount;
          inventory.setItem(selected.slot, fresh);
        }
        notify(player, "§a거래 물품이 등록되었습니다. 상대 직업 플레이어가 수락할 때까지 안전하게 보관됩니다.");
        showTradeChannelMenu(player, channelKey);
      } catch (error) {
        saveTradeOffer(channelKey, null);
        console.warn(`[직업 거래소] 예치 실패: ${error}`);
        notify(player, "§c예치 중 오류가 발생해 거래 등록을 취소했습니다.");
      }
    });
  });
}

function cancelTradeOffer(player, channelKey) {
  const offer = loadTradeOffer(channelKey);
  if (!offer || offer.status === "processing" || offer.ownerId !== player.id) {
    notify(player, "§c취소할 수 있는 본인 거래가 없습니다.");
    showTradeChannelMenu(player, channelKey);
    return;
  }

  if (!saveTradeOffer(channelKey, { ...offer, status: "processing", cancelledBy: player.id })) {
    notify(player, "§c거래 취소를 시작하지 못했습니다.");
    return;
  }
  if (!giveTradeStack(player, offer)) {
    saveTradeOffer(channelKey, offer);
    return;
  }
  if (!saveTradeOffer(channelKey, null)) {
    // 저장 삭제에 실패하면 중복 수령을 막기 위해 지급된 아이템을 회수할 수 없으므로 완료를 알리지 않는다.
    notify(player, "§c거래 상태 저장에 실패했습니다. 관리자 확인이 필요합니다.");
    return;
  }
  notify(player, "§a거래가 취소되고 등록한 아이템을 돌려받았습니다.");
  showTradeChannelMenu(player, channelKey);
}

function acceptTradeOffer(player, channelKey) {
  const job = getJob(player);
  if (!canAccessChannel(job, channelKey)) {
    notify(player, "§c이 거래를 수락할 권한이 없습니다.");
    return;
  }

  const offer = loadTradeOffer(channelKey);
  if (offer?.status === "processing") {
    notify(player, "§e이미 처리 중인 거래입니다. 잠시 기다려 주세요.");
    return;
  }
  if (!offer) {
    notify(player, "§c이미 종료된 거래입니다.");
    showTradeChannelMenu(player, channelKey);
    return;
  }
  if (offer.ownerId === player.id || offer.ownerJob === job) {
    notify(player, "§c상대 직업 플레이어만 이 거래를 수락할 수 있습니다.");
    return;
  }

  // 지급 전에 거래 슬롯을 잠가 재진입·중복 수령을 방지한다.
  const lockedOffer = { ...offer, status: "processing", acceptedBy: player.id };
  if (!saveTradeOffer(channelKey, lockedOffer)) {
    notify(player, "§c거래를 잠글 수 없어 수락을 중단했습니다.");
    return;
  }

  if (!giveTradeStack(player, offer)) {
    saveTradeOffer(channelKey, offer);
    return;
  }

  if (!saveTradeOffer(channelKey, null)) {
    notify(player, "§c거래 완료 저장에 실패했습니다. 중복 지급 방지를 위해 거래 슬롯을 잠근 상태로 유지합니다.");
    return;
  }

  notify(player, `§b[거래 완료] ${formatTradeItemName(offer.typeId, offer.nameTag)} x${offer.amount}개를 받았습니다.`);
  const owner = world.getAllPlayers().find((candidate) => candidate.id === offer.ownerId);
  if (owner) notify(owner, `§a[거래 완료] ${player.name}님이 등록 물품을 수락했습니다.`);
  showTradeChannelMenu(player, channelKey);
}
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

  form.button("§a§l[마을 귀환] 중앙 광장으로 이동");
  const townReturnIndex = JOB_TAGS.length + 1 +
    ((currentJob === "smith" || currentJob === "farmer") ? 1 : 0);

  form.show(player).then((res) => {
    if (res.canceled) return;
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
// 직업별 상시 능력 시스템
// ========================================

// 농부 재생 상태 저장
const FARMER_REGEN_STATE = new Map();

// 10틱마다 직업 능력 갱신
system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    const job = getJob(player);

    if (!job) {
      FARMER_REGEN_STATE.delete(player.id);
      continue;
    }

    try {
      const level = getJobLevel(player, job);

      // ========================================
      // 광부
      // ========================================
      if (job === "miner") {

        // Lv.10 야간 투시
        if (level >= 10) {
          player.addEffect("night_vision", 300, {
            amplifier: 0,
            showParticles: false
          });
        }
      }

      // ========================================
      // 농부
      // ========================================
      else if (job === "farmer") {

        const health = player.getComponent("minecraft:health");

        if (!health) continue;

        const currentHealth = health.currentValue;
        const maxHealth = health.effectiveMax;

        const healthPercent = currentHealth / maxHealth;

        let state = FARMER_REGEN_STATE.get(player.id);

        if (!state) {
          state = {
            active: false,
            cooldown: 0
          };
        }

        // 체력이 60% 이하일 때 재생 시작
        if (!state.active && healthPercent <= 0.6) {
          state.active = true;
          state.cooldown = 200;
        }

        // 체력이 80% 이상이면 재생 종료
        if (state.active && healthPercent >= 0.8) {
          state.active = false;
          state.cooldown = 0;
        }

        if (state.active) {
          state.cooldown -= 10;

          // 10초마다 회복
          if (state.cooldown <= 0) {

            let healAmount = 1;

            // Lv.5: +0.25하트
            if (level >= 5) {
              healAmount += 0.5;
            }

            // Lv.15: +0.25하트
            if (level >= 15) {
              healAmount += 0.5;
            }

            health.setCurrentValue(
              Math.min(maxHealth, currentHealth + healAmount)
            );

            state.cooldown = 200;
          }
        }

        FARMER_REGEN_STATE.set(player.id, state);
      }

      // ========================================
      // 대장장이
      // 용암 피해 감소는 entityHurt 이벤트에서 실제 피해량을 일부 회복하는 방식으로 처리
      // 자동 화염 저항 효과는 부여하지 않는다.
      // ========================================
      else if (job === "smith") {
        // 별도의 상시 효과 없음
      }

      // ========================================
      // 탐험가
      // ========================================
      else if (job === "explorer") {

        // 힘: Lv.10 / 25 / 35
        const strengthAmp =
          level >= 35 ? 2 :
          level >= 25 ? 1 :
          level >= 10 ? 0 : -1;

        if (strengthAmp >= 0) {
          player.addEffect("strength", 60, {
            amplifier: strengthAmp,
            showParticles: false
          });
        }

        // 점프 강화: Lv.5 / 20
        const jumpAmp =
          level >= 20 ? 1 :
          level >= 5 ? 0 : -1;

        if (jumpAmp >= 0) {
          player.addEffect("jump_boost", 60, {
            amplifier: jumpAmp,
            showParticles: false
          });
        }
      }

    } catch (error) {
      console.warn(`[JobAbility] ${player.name}: ${error}`);
    }
  }
}, 10);

// 대장장이 용암 피해 감소: Lv.10 10%, Lv.40 추가 10% (총 20%)
// 화염 저항을 자동 부여하지 않고, 실제 용암 피해에만 적용한다.
world.afterEvents.entityHurt.subscribe((event) => {
  const hurt = event.hurtEntity;
  if (hurt?.typeId !== "minecraft:player") return;
  if (event.damageSource?.cause !== "lava") return;

  const job = getJob(hurt);
  if (job !== "smith") return;

  const level = getJobLevel(hurt, "smith");
  const reduction = level >= 40 ? 0.20 : level >= 10 ? 0.10 : 0;
  if (reduction <= 0) return;

  const restore = Math.max(0, Number(event.damage) || 0) * reduction;
  if (restore <= 0) return;

  system.run(() => {
    try {
      const health = hurt.getComponent("minecraft:health");
      if (!health || health.currentValue <= 0) return;
      health.setCurrentValue(Math.min(health.effectiveMax, health.currentValue + restore));
    } catch {}
  });
});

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

// 제작대/화로 등 작업 블록 사용 제한 (대장장이 전용)
world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
  const player = event.player;
  const blockId = event.block.typeId;
  const job = getJob(player);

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
// 거대 화산 생성 시스템
// ========================================

const VOLCANO = {
  x: 700,
  z: 700,
  baseY: 64,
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

  console.warn("[VolcanoRepair] 실제 용암 폭포 생성 시작");

  // 화산 정상 외곽에 용암 원천 블록 6개 설치
  // 이후 용암의 자연 유체 업데이트로 산비탈을 따라 흐르게 한다.
  const lavaSourceY = topY - 1;
  const lavaSourceRadius = VOLCANO.topRadius + 3;

  for (let stream = 0; stream < 6; stream++) {
    const angle = Math.PI * 2 * stream / 6;

    const x = Math.floor(
      VOLCANO.x + Math.cos(angle) * lavaSourceRadius
    );

    const z = Math.floor(
      VOLCANO.z + Math.sin(angle) * lavaSourceRadius
    );

    try {
      dimension.runCommand(
        `setblock ${x} ${lavaSourceY} ${z} lava`
      );

      console.warn(
        `[VolcanoRepair] 용암 원천 ${stream + 1}/6 생성: ${x}, ${lavaSourceY}, ${z}`
      );
    } catch (error) {
      console.warn(
        `[VolcanoRepair] 용암 원천 생성 실패: ${error}`
      );
    }

    yield;
  }

  console.warn("[VolcanoRepair] 6갈래 용암 원천 설치 완료");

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

  // 화산 내부 던전은 강화방과 분리된 독립 장소로 먼저 생성한다.
  yield* generateVolcanoInteriorDungeon(dimension);
  yield* generateVolcanoShrineAndForge(dimension);

  // 청크 로더 반환
  removeVolcanoChunks();
}


// ========================================
// 분화구 공중 신전 + 지하 대장장이 전용 강화방
// ========================================

const BLACKSMITH_FORGE = {
  x: 700,
  z: 700,
  floorY: 202,
  interiorWidth: 13,
  interiorHeight: 14
};
// ========================================
// 화산 강화 구역 전체 배치
// ========================================

const VOLCANO_FORGE_AREA = {
  floorY: BLACKSMITH_FORGE.floorY,

  // 용암통로 바로 아래의 용암통로방
  lavaRoom: {
    minX: 718, maxX: 727,
    minZ: 695, maxZ: 705
  },

  // 용암통로방 오른쪽의 자석석방
  lodestoneRoom: {
    minX: 728, maxX: 736,
    minZ: 696, maxZ: 704
  },

  // 용암통로방과 자석석방 사이의 두 번째 자동문
  doorRoom: {
    minX: 727, maxX: 728,
    minZ: 696, maxZ: 704
  },

  // 용암통로는 용암통로방의 우물 중앙으로 수직 하강
  lavaCorridor: {
    minX: 721, maxX: 725,
    minZ: 698, maxZ: 702,
    minY: 203, maxY: 232
  }
};

// ========================================
// 10. 화산 자동문 설정
// ========================================

const VOLCANO_AUTO_DOOR = {
  // 용암통로방 천장 겸 용암통로 바닥인 수평 자동 해치
  x: 723,
  z: 700,
  y: BLACKSMITH_FORGE.floorY + BLACKSMITH_FORGE.interiorHeight + 1,
  width: 3,
  height: 1,
  closedBlock: "minecraft:polished_blackstone_bricks",
  openBlock: "minecraft:air",
  open: false,
  activated: true
};

const VOLCANO_ROOM_DOOR = {
  x: 727,
  y: BLACKSMITH_FORGE.floorY + 1,
  z: 700,
  height: 4,
  open: false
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

        const min = -Math.floor(BLACKSMITH_FORGE.interiorWidth / 2);
        const max = Math.floor(BLACKSMITH_FORGE.interiorWidth / 2);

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

const forgeDoorX = cx + Math.floor(BLACKSMITH_FORGE.interiorWidth / 2) + 1;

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
  // 9. 용암통로방 천장 해치 + 오른쪽 자석석방
  // ========================================

  const accessFloorY = BLACKSMITH_FORGE.floorY;
  const accessCeilingY = accessFloorY + BLACKSMITH_FORGE.interiorHeight + 1;
  const lavaRoom = VOLCANO_FORGE_AREA.lavaRoom;
  const magnet = VOLCANO_FORGE_AREA.lodestoneRoom;
  const wellX = VOLCANO_AUTO_DOOR.x;
  const wellZ = VOLCANO_AUTO_DOOR.z;

  // 이전 통로 잔재를 정리하되 강화방과 기존 신전은 건드리지 않는다.
  for (let x = 718; x <= 736; x++) {
    for (let z = 695; z <= 705; z++) {
      for (let y = accessFloorY + 1; y <= accessCeilingY; y++) {
        put(x, y, z, "minecraft:air");
      }
    }
  }

  // 용암통로방: 용암통로 바로 아래. 천장은 자동 해치가 들어갈 자리를 비운다.
  for (let x = lavaRoom.minX; x <= lavaRoom.maxX; x++) {
    for (let z = lavaRoom.minZ; z <= lavaRoom.maxZ; z++) {
      const boundary = x === lavaRoom.minX || x === lavaRoom.maxX ||
        z === lavaRoom.minZ || z === lavaRoom.maxZ;
      put(x, accessFloorY, z, "minecraft:polished_blackstone_bricks");
      put(x, accessCeilingY, z, "minecraft:polished_blackstone_bricks");
      for (let y = accessFloorY + 1; y < accessCeilingY; y++) {
        put(x, y, z, boundary ? "minecraft:polished_blackstone_bricks" : "minecraft:air");
      }
    }
    if (count % 200 === 0) yield;
  }

  // 3x3 수평 자동 해치: 닫히면 방의 천장/용암통로의 바닥, 열리면 수직 통로가 연결된다.
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      put(wellX + dx, accessCeilingY, wellZ + dz, VOLCANO_AUTO_DOOR.closedBlock);
    }
  }

  // 수직 용암통로는 해치 바로 위에서 끝난다. 중앙 통행 공간은 비워 두고
  // 주변을 내화 암반으로 감싸 용암이 방으로 흘러내리지 않도록 한다.
  const lavaShaftTop = Math.min(shrineY - 5, 232);
  for (let x = wellX - 2; x <= wellX + 2; x++) {
    for (let z = wellZ - 2; z <= wellZ + 2; z++) {
      const outerWall = Math.abs(x - wellX) === 2 || Math.abs(z - wellZ) === 2;
      for (let y = accessCeilingY + 1; y <= lavaShaftTop; y++) {
        const innerRim = Math.abs(x - wellX) === 1 || Math.abs(z - wellZ) === 1;
        put(x, y, z, outerWall ? "minecraft:bedrock" :
          innerRim ? "minecraft:basalt" : "minecraft:air");
        if (count % 200 === 0) yield;
      }
    }
  }

  // 용암통로방 내부 레버. 레버를 누르면 오른쪽 벽의 두 번째 문이 열린다.
  put(719, accessFloorY + 1, 700, "minecraft:lever");

  // 자석석방은 용암통로방 오른쪽에 같은 높이로 배치한다.
  for (let x = magnet.minX; x <= magnet.maxX; x++) {
    for (let z = magnet.minZ; z <= magnet.maxZ; z++) {
      const boundary = x === magnet.minX || x === magnet.maxX ||
        z === magnet.minZ || z === magnet.maxZ;
      put(x, accessFloorY, z, "minecraft:polished_blackstone_bricks");
      put(x, accessCeilingY, z, "minecraft:polished_blackstone_bricks");
      for (let y = accessFloorY + 1; y < accessCeilingY; y++) {
        put(x, y, z, boundary ? "minecraft:polished_blackstone_bricks" : "minecraft:air");
      }
    }
    if (count % 200 === 0) yield;
  }

  // 두 번째 문은 두 방 사이 오른쪽 벽에 설치한다. 초기 상태는 닫힘.
  for (let x = 727; x <= 728; x++) {
    for (let z = 699; z <= 701; z++) {
      for (let y = accessFloorY + 1; y <= accessFloorY + VOLCANO_ROOM_DOOR.height; y++) {
        put(x, y, z, "minecraft:polished_blackstone_bricks");
      }
    }
  }

  // 이전 버전에서 자석석방 위에 남긴 굴뚝·연통 잔재를 제거한다.
  for (let x = magnet.minX; x <= magnet.maxX; x++) {
    for (let z = magnet.minZ; z <= magnet.maxZ; z++) {
      for (let y = accessCeilingY + 1; y <= Math.min(shrineY - 1, 240); y++) {
        put(x, y, z, "minecraft:basalt");
        if (count % 200 === 0) yield;
      }
    }
  }

  // 자석석은 방 안에 설치한다. Lv.25 이상 대장장이만 작동 가능.
  put(732, accessFloorY + 1, 700, "minecraft:lodestone");
  for (const [dx, dy, dz] of [[1,0,0],[1,1,0],[1,2,0],[0,1,1],[0,2,1]]) {
    put(732 + dx, accessFloorY + 1 + dy, 700 + dz, "minecraft:air");
  }

  console.warn("[BlacksmithForge] 용암통로 아래 천장 해치·레버식 오른쪽 문·자석석방 생성 완료");
  generateVolcanoAutoDoor(dimension);
  startVolcanoAutoDoorController(dimension);
  console.warn("[VolcanoStructure] 공중 신전 및 전용 강화방 생성 완료");

}
// ========================================
// 화산 자동문 생성
// ========================================

function generateVolcanoAutoDoor(dimension) {
  const door = VOLCANO_AUTO_DOOR;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      dimension.getBlock({ x: door.x + dx, y: door.y, z: door.z + dz })
        ?.setType(door.closedBlock);
    }
  }
  setVolcanoDoorState(dimension, false);
  setVolcanoRoomDoorState(dimension, false);
  console.warn("[VolcanoDoor] 용암통로방 천장형 자동 해치 생성 완료");
}

function setVolcanoRoomDoorState(dimension, open) {
  const door = VOLCANO_ROOM_DOOR;
  for (let x = 727; x <= 728; x++) {
    for (let z = door.z - 1; z <= door.z + 1; z++) {
      for (let y = door.y; y < door.y + door.height; y++) {
        dimension.getBlock({ x, y, z })
          ?.setType(open ? "minecraft:air" : "minecraft:polished_blackstone_bricks");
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
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      dimension.getBlock({ x: door.x + dx, y: door.y, z: door.z + dz })
        ?.setType(open ? "minecraft:air" : door.closedBlock);
    }
  }
  door.open = open;
  console.warn(open ? "[VolcanoDoor] 천장 해치 열림" : "[VolcanoDoor] 천장 해치 닫힘");
}

// ========================================
// 화산 내부 고대 신전 던전
// ========================================
const VOLCANO_DUNGEON = {
  x: 700,
  y: 105,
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

  volcanoRepairStarted = true;

  console.warn("[VolcanoRepair] 화산 생성 및 보수 준비 시작");

  removeVolcanoChunks();

  system.runTimeout(() => {
    loadVolcanoChunks();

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

const ranges = [
  [464, 623, 464, 623],
  [624, 783, 464, 623],
  [784, 943, 464, 623],

  [464, 623, 624, 783],
  [624, 783, 624, 783],
  [784, 943, 624, 783],

  [464, 623, 784, 943],
  [624, 783, 784, 943],
  [784, 943, 784, 943]
];


  for (let i = 0; i < ranges.length; i++) {
    const [x1, x2, z1, z2] = ranges[i];

    try {
      const result = dimension.runCommand(
        `tickingarea add ${x1} -64 ${z1} ${x2} 319 ${z2} volcano_${i + 1} true`
      );

      console.warn(
        `[VolcanoLoader] ${i + 1}번 구역 결과: ` +
        `successCount=${result?.successCount}, ` +
        `statusMessage=${result?.statusMessage}`
);
    } catch (error) {
      console.warn(`[VolcanoLoader] ${i + 1}번 구역 오류: ${error}`);
    }
  }
 try {
  const result = dimension.runCommand("tickingarea list");

  console.warn(
    "[VolcanoLoader] 청크 로더 목록: " +
    String(result?.statusMessage ?? "응답 메시지 없음")
  );
} catch (error) {
  console.warn("[VolcanoLoader] 목록 확인 실패: " + error);
}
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

// ========================================
// 피로도 시스템
// 최대 피로도 100, 활동으로 증가하고 휴식 중 천천히 감소한다.
// 피로도 100에서는 60초마다 체력 0.5하트(체력 수치 1) 감소.
// ========================================

const FATIGUE_STORAGE_KEY = "rpg_player_fatigue_v1";
const FATIGUE_MAX = 100;
const FATIGUE_STATE = new Map();
let FATIGUE_DATA_LOADED = false;
const FATIGUE_POSITION = new Map();
const FATIGUE_ACTIONBAR_TICK = new Map();

function loadFatigueData() {
  if (FATIGUE_DATA_LOADED) return;
  FATIGUE_DATA_LOADED = true;
  try {
    const raw = world.getDynamicProperty(FATIGUE_STORAGE_KEY);
    if (typeof raw !== "string" || !raw) return;
    const data = JSON.parse(raw);
    for (const [playerId, saved] of Object.entries(data)) {
      if (!saved || typeof saved !== "object") continue;
      FATIGUE_STATE.set(playerId, {
        value: Math.max(0, Math.min(FATIGUE_MAX, Number(saved.value) || 0)),
        exhaustionTicks: Math.max(0, Number(saved.exhaustionTicks) || 0),
        restTicks: 0
      });
    }
  } catch (error) {
    console.warn(`[Fatigue] 저장 데이터 로드 실패: ${error}`);
  }
}

function saveFatigueData() {
  try {
    const data = {};
    for (const [playerId, state] of FATIGUE_STATE) {
      data[playerId] = {
        value: state.value,
        exhaustionTicks: state.exhaustionTicks
      };
    }
    world.setDynamicProperty(FATIGUE_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn(`[Fatigue] 저장 실패: ${error}`);
  }
}

function reducePlayerFatigue(player, amount, reason = "회복 아이템") {
  if (!player || player.typeId !== "minecraft:player" || amount <= 0) return 0;
  const state = getFatigueState(player);
  const before = state.value;
  state.value = Math.max(0, state.value - amount);
  state.restTicks = 0;
  if (state.value < FATIGUE_MAX) state.exhaustionTicks = 0;
  const recovered = before - state.value;
  if (recovered > 0) saveFatigueData();
  return recovered;
}

function getFatigueState(player) {
  loadFatigueData();
  let state = FATIGUE_STATE.get(player.id);
  if (!state) {
    state = { value: 0, exhaustionTicks: 0, restTicks: 0 };
    FATIGUE_STATE.set(player.id, state);
  }
  return state;
}

function addPlayerFatigue(player, amount, reason = "활동") {
  if (!player || player.typeId !== "minecraft:player" || amount <= 0) return;
  const state = getFatigueState(player);
  const before = state.value;
  state.value = Math.min(FATIGUE_MAX, state.value + amount);
  state.restTicks = 0;
  if (state.value !== before) saveFatigueData();
}

function getFatiguePenaltyLevel(value) {
  if (value >= 100) return 3;
  if (value >= 75) return 2;
  if (value >= 50) return 1;
  if (value >= 25) return 0;
  return -1;
}

// 광물 채굴과 작물 수확으로 피로도 증가
world.afterEvents.playerBreakBlock.subscribe((event) => {
  const player = event.player;
  const blockId = event.brokenBlockPermutation?.type?.id;
  if (!player || !blockId) return;

  if (ORE_BLOCKS.has(blockId)) {
    addPlayerFatigue(player, 0.5, "광물 채굴");
  } else if (CROP_BLOCKS.has(blockId)) {
    addPlayerFatigue(player, 0.25, "농작물 수확");
  }
});

// 공격하거나 공격받는 전투 활동으로 피로도 증가
world.afterEvents.entityHurt.subscribe((event) => {
  const attacker = event.damageSource?.damagingEntity;
  const hurt = event.hurtEntity;

  if (attacker?.typeId === "minecraft:player") {
    addPlayerFatigue(attacker, 0.75, "전투");
  }
  if (hurt?.typeId === "minecraft:player" && hurt.id !== attacker?.id) {
    addPlayerFatigue(hurt, 0.5, "전투");
  }
});

// 이동 속도를 기준으로 달리기 감지
system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    try {
      const pos = player.location;
      const previous = FATIGUE_POSITION.get(player.id);
      FATIGUE_POSITION.set(player.id, {
        x: pos.x, y: pos.y, z: pos.z, dimension: player.dimension.id
      });

      if (!previous || previous.dimension !== player.dimension.id) continue;
      const dx = pos.x - previous.x;
      const dy = pos.y - previous.y;
      const dz = pos.z - previous.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

      // 실제 전력 질주에 가까운 이동만 피로도로 계산한다.
      // 기존 0.5/초에서 0.1/초로 낮춰 장거리 이동 부담을 완화한다.
      if (distance >= 4) addPlayerFatigue(player, 0.1, "달리기");
    } catch {}
  }
}, 20);

// 잡화상 에너지 드링크: 사용 시 피로도 5 회복
world.afterEvents.itemUse.subscribe((event) => {
  const player = event.source;
  const item = event.itemStack;
  if (player?.typeId !== "minecraft:player") return;
  if (item?.typeId !== "minecraft:honey_bottle" || item.nameTag !== "§b에너지 드링크") return;

  const recovered = reducePlayerFatigue(player, 5, "에너지 드링크");
  if (recovered > 0) {
    player.sendMessage(`§b[에너지 드링크] §f피로도가 ${recovered} 회복되었습니다. (현재 ${Math.round(getFatigueState(player).value)}/${FATIGUE_MAX})`);
  } else {
    player.sendMessage("§7[에너지 드링크] 피로도가 이미 0입니다.");
  }
});

// 피로도 효과, 휴식 회복, 탈진 피해
system.runInterval(() => {
  let needsSave = false;

  for (const player of world.getAllPlayers()) {
    try {
      const state = getFatigueState(player);
      const value = state.value;
      const penalty = getFatiguePenaltyLevel(value);

      if (penalty >= 0) {
        // 이동 속도 감소
        player.addEffect("slowness", 40, {
          amplifier: penalty,
          showParticles: false
        });
        // 채굴 속도 감소
        player.addEffect("mining_fatigue", 40, {
          amplifier: penalty,
          showParticles: false
        });
        // Bedrock에서 공격 속도를 직접 낮추는 안정적인 API가 없어
        // 피로가 높을 때 약화 효과로 전투 효율을 낮춘다.
        player.addEffect("weakness", 40, {
          amplifier: penalty,
          showParticles: false
        });
      }

      // 활동이 없으면 10초마다 피로도 1 감소
      state.restTicks += 20;
      if (state.restTicks >= 200) {
        state.restTicks = 0;
        if (state.value > 0) {
          state.value = Math.max(0, state.value - 1);
          needsSave = true;
        }
      }

      // 피로도 100일 때 60초마다 체력 0.5하트 감소
      if (state.value >= FATIGUE_MAX) {
        state.exhaustionTicks += 20;
        if (state.exhaustionTicks >= 1200) {
          state.exhaustionTicks -= 1200;
          const health = player.getComponent("minecraft:health");
          if (health && health.currentValue > 0) {
            health.setCurrentValue(Math.max(0, health.currentValue - 1));
          }
          needsSave = true;
        }
      } else if (state.exhaustionTicks !== 0) {
        state.exhaustionTicks = 0;
        needsSave = true;
      }

      // 피로도 표시
      const lastShown = FATIGUE_ACTIONBAR_TICK.get(player.id) ?? -1000;
      if (system.currentTick - lastShown >= 100) {
        const color = value >= 75 ? "§c" : value >= 50 ? "§e" : "§a";
        player.onScreenDisplay.setActionBar(
          `§7피로도: ${color}${Math.round(value)}§7/${FATIGUE_MAX}`
        );
        FATIGUE_ACTIONBAR_TICK.set(player.id, system.currentTick);
      }
    } catch (error) {
      console.warn(`[Fatigue] ${player.name}: ${error}`);
    }
  }

  if (needsSave) saveFatigueData();
}, 20);

world.afterEvents.playerLeave.subscribe((event) => {
  FATIGUE_POSITION.delete(event.playerId);
  FATIGUE_ACTIONBAR_TICK.delete(event.playerId);
  saveFatigueData();
});
// ========================================
// 중앙 마을 / 화폐 / 상점 / 귀환 / 시설 시스템
// 마을 중심: 오버월드 (0, 0), 기본 구역: 200x200
// ========================================

const TOWN_CENTER = { x: 0, z: 0 };
const TOWN_HALF_SIZE = 100;
let TOWN_BASE_Y = 70;
let TOWN_GENERATION_RUNNING = false;
const TOWN_MONEY_KEY = "rpg_player_money_v1";
const TOWN_FIRST_JOB_KEY = "rpg_first_job_reward_v1";
const TOWN_GENERATED_KEY = "rpg_town_generated_v1";
const TOWN_STYLE_VERSION_KEY = "rpg_town_style_version_v1";
const TOWN_BASE_Y_KEY = "rpg_town_base_y_v1";
const TOWN_NPC_TAG = "rpg_town_merchant";
const TOWN_MAP_KEY = "rpg_explorer_map_data_v1";
const TOWN_PROTECTED_AREAS = [
  { minX: -100, maxX: 99, minZ: -100, maxZ: 99 },
  // 마을 외곽 도로와 건물의 완충 구역
  { minX: -105, maxX: 104, minZ: -105, maxZ: 104 }
];

const TOWN_SHOPS = {
  mineral: {
    title: "광물상",
    greeting: "기본 광물을 판매하고 플레이어의 광물을 매입합니다.",
    sells: [
      ["minecraft:coal", "석탄", 8],
      ["minecraft:raw_copper", "구리 원석", 10],
      ["minecraft:copper_ingot", "구리 주괴", 16],
      ["minecraft:raw_iron", "철 원석", 18],
      ["minecraft:iron_ingot", "철 주괴", 32],
    ],
    buys: [
      ["minecraft:coal", "석탄", 4],
      ["minecraft:raw_copper", "구리 원석", 5],
      ["minecraft:copper_ingot", "구리 주괴", 8],
      ["minecraft:raw_iron", "철 원석", 9],
      ["minecraft:iron_ingot", "철 주괴", 16],
      ["minecraft:raw_gold", "금 원석", 15],
      ["minecraft:gold_ingot", "금 주괴", 24],
      ["minecraft:redstone", "레드스톤", 5],
      ["minecraft:lapis_lazuli", "청금석", 8],
      ["minecraft:diamond", "다이아몬드", 100],
      ["minecraft:emerald", "에메랄드", 75],
      ["minecraft:quartz", "네더 석영", 10],
      ["minecraft:ancient_debris", "고대 잔해", 180],
      ["minecraft:amethyst_shard", "자수정 조각", 12],
      ["minecraft:prismarine_crystals", "프리즈머린 수정", 14],
      ["minecraft:echo_shard", "메아리 조각", 90]
    ]
  },
  seeds: {
    title: "농산물상",
    greeting: "씨앗을 판매하고 농부가 생산한 일반 농산물을 매입합니다.",
    sells: [
      ["minecraft:wheat_seeds", "밀 씨앗", 5],
      ["minecraft:beetroot_seeds", "비트 씨앗", 7],
      ["minecraft:melon_seeds", "수박 씨앗", 12],
      ["minecraft:pumpkin_seeds", "호박 씨앗", 12]
    ],
    buys: [
      ["minecraft:wheat", "밀", 5],
      ["minecraft:carrot", "당근", 5],
      ["minecraft:potato", "감자", 5],
      ["minecraft:beetroot", "비트", 5],
      ["minecraft:melon_slice", "수박 조각", 3],
      ["minecraft:pumpkin", "호박", 9],
      ["minecraft:sugar_cane", "사탕수수", 4],
      ["minecraft:cocoa_beans", "코코아 콩", 5],
      ["minecraft:nether_wart", "네더 사마귀", 8],
      ["minecraft:bamboo", "대나무", 2],
      ["minecraft:sweet_berries", "달콤한 열매", 3],
      ["minecraft:glow_berries", "발광 열매", 7],
      ["minecraft:apple", "사과", 6],
      ["minecraft:brown_mushroom", "갈색 버섯", 3],
      ["minecraft:red_mushroom", "빨간 버섯", 3],
      ["minecraft:egg", "달걀", 4],
      ["minecraft:milk_bucket", "우유", 10],
      ["minecraft:honey_bottle", "꿀이 든 병", 9]
    ]
  },
  food: {
    title: "음식상",
    greeting: "바닐라 음식만 판매합니다. 플레이어 물품은 매입하지 않습니다.",
    sells: [
      ["minecraft:beetroot", "비트", 5],
      ["minecraft:bread", "빵", 12],
      ["minecraft:cooked_cod", "구운 대구", 18],
      ["minecraft:cooked_salmon", "구운 연어", 25],
      ["minecraft:cooked_chicken", "구운 닭고기", 28],
      ["minecraft:cooked_porkchop", "구운 돼지고기", 32],
      ["minecraft:cooked_mutton", "구운 양고기", 30],
      ["minecraft:cooked_beef", "구운 소고기", 38],
      ["minecraft:baked_potato", "구운 감자", 13],
      ["minecraft:mushroom_stew", "버섯 스튜", 24],
      ["minecraft:rabbit_stew", "토끼 스튜", 35],
      ["minecraft:golden_carrot", "황금 당근", 65],
      ["minecraft:golden_apple", "황금 사과", 140]
    ],
    buys: []
  },
  general: {
    title: "잡화상",
    greeting: "에너지 드링크와 탐험 지도를 취급하고 몬스터 부산물을 매입합니다.",
    sells: [
      ["minecraft:honey_bottle", "§b에너지 드링크", 15, "§b에너지 드링크"]
    ],
    buys: [
      ["minecraft:rotten_flesh", "썩은 살점", 2],
      ["minecraft:bone", "뼈", 3],
      ["minecraft:string", "실", 3],
      ["minecraft:spider_eye", "거미 눈", 5],
      ["minecraft:gunpowder", "화약", 7],
      ["minecraft:ender_pearl", "엔더 진주", 35],
      ["minecraft:blaze_rod", "블레이즈 막대", 25],
      ["minecraft:ghast_tear", "가스트 눈물", 55],
      ["minecraft:slime_ball", "슬라임볼", 8],
      ["minecraft:phantom_membrane", "팬텀 막", 18],
      ["minecraft:shulker_shell", "셜커 껍데기", 65],
      ["minecraft:prismarine_shard", "프리즈머린 조각", 8],
      ["minecraft:nautilus_shell", "앵무조개 껍데기", 45],
      ["minecraft:leather", "가죽", 5],
      ["minecraft:feather", "깃털", 2]
    ]
  }
};


const TOWN_MARKET_KEY = "rpg_town_market_v1";
function loadTownMarket() {
  try {
    const raw = world.getDynamicProperty(TOWN_MARKET_KEY);
    return typeof raw === "string" && raw ? JSON.parse(raw) : { items: {}, lastRestock: 0 };
  } catch { return { items: {}, lastRestock: 0 }; }
}
function saveTownMarket(data) {
  try { world.setDynamicProperty(TOWN_MARKET_KEY, JSON.stringify(data)); } catch {}
}
function getTownMarketItem(shopId, typeId) {
  const market = loadTownMarket();
  const key = shopId + ":" + typeId;
  if (!market.items[key]) market.items[key] = { stock: 32, demand: 0 };
  return market.items[key];
}
function getTownItemPrice(shopId, typeId, basePrice) {
  const item = getTownMarketItem(shopId, typeId);
  const multiplier = Math.max(0.75, Math.min(1.5, 1 + item.demand / 100));
  return Math.max(1, Math.round(basePrice * multiplier));
}
function recordTownTrade(shopId, typeId, amount, mode) {
  const market = loadTownMarket();
  const key = shopId + ":" + typeId;
  if (!market.items[key]) market.items[key] = { stock: 32, demand: 0 };
  const item = market.items[key];
  if (mode === "buy") {
    item.stock = Math.max(0, item.stock - amount);
    item.demand = Math.min(50, item.demand + amount * 2);
  } else {
    item.stock = Math.min(64, item.stock + amount);
    item.demand = Math.max(-25, item.demand - amount);
  }
  market.items[key] = item;
  saveTownMarket(market);
}
system.runInterval(() => {
  const market = loadTownMarket();
  const now = Date.now();
  if (!market.lastRestock) market.lastRestock = now;
  if (now - market.lastRestock < 30 * 60 * 1000) return;
  for (const key of Object.keys(market.items || {})) {
    const item = market.items[key];
    item.stock = Math.min(64, (Number(item.stock) || 0) + 32);
    item.demand = Math.trunc((Number(item.demand) || 0) * 0.5);
  }
  market.lastRestock = now;
  saveTownMarket(market);
  console.warn("[TownMarket] 상점 재고 보충 및 가격 안정화 완료");
}, 1200);

function loadTownMoney() {
  try {
    const raw = world.getDynamicProperty(TOWN_MONEY_KEY);
    return typeof raw === "string" && raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}
function saveTownMoney(data) {
  try { world.setDynamicProperty(TOWN_MONEY_KEY, JSON.stringify(data)); }
  catch (error) { console.warn(`[TownMoney] 저장 실패: ${error}`); }
}
function getTownMoney(player) {
  const data = loadTownMoney();
  return Math.max(0, Math.floor(Number(data[player.id]) || 0));
}
function changeTownMoney(player, delta) {
  const data = loadTownMoney();
  const next = Math.max(0, Math.floor(Number(data[player.id]) || 0) + delta);
  if (next < 0 || (delta < 0 && (Number(data[player.id]) || 0) < -delta)) return false;
  data[player.id] = next;
  saveTownMoney(data);
  return true;
}
function grantStartingTownMoney(player) {
  try {
    const raw = world.getDynamicProperty(TOWN_FIRST_JOB_KEY);
    const data = typeof raw === "string" && raw ? JSON.parse(raw) : {};
    if (data[player.id]) return false;
    const money = loadTownMoney();
    money[player.id] = (Number(money[player.id]) || 0) + 30;
    saveTownMoney(money);
    data[player.id] = true;
    world.setDynamicProperty(TOWN_FIRST_JOB_KEY, JSON.stringify(data));
    player.sendMessage("§6[초기 정착 지원금] §e30G§f를 지급했습니다!");
    return true;
  } catch (error) {
    console.warn(`[TownMoney] 초기 자금 지급 실패: ${error}`);
    return false;
  }
}

function isTownProtectedLocation(location) {
  const x = Math.floor(location.x), z = Math.floor(location.z);
  return TOWN_PROTECTED_AREAS.some(a =>
    x >= a.minX && x <= a.maxX && z >= a.minZ && z <= a.maxZ
  );
}
function isTownFarmLocation(location) {
  const x = Math.floor(location.x), z = Math.floor(location.z);
  return x >= -90 && x <= -45 && z >= 35 && z <= 85;
}
function isTownRepairBlock(block) {
  const p = block.location;
  return Math.floor(p.x) >= 48 && Math.floor(p.x) <= 70 &&
    Math.floor(p.z) >= 38 && Math.floor(p.z) <= 60;
}

function townSetBlock(dimension, x, y, z, typeId) {
  try {
    const block = dimension.getBlock({ x, y, z });
    if (block) block.setType(typeId);
  } catch {}
}
function townFill(dimension, x1, y1, z1, x2, y2, z2, typeId) {
  for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
      for (let z = Math.min(z1, z2); z <= Math.max(z1, z2); z++) {
        townSetBlock(dimension, x, y, z, typeId);
      }
    }
  }
}
function buildTownRoad(dimension, x1, z1, x2, z2, width = 5) {
  const half = Math.floor(width / 2);
  const minX = x1 === x2 ? x1 - half : Math.min(x1, x2);
  const maxX = x1 === x2 ? x1 + half : Math.max(x1, x2);
  const minZ = z1 === z2 ? z1 - half : Math.min(z1, z2);
  const maxZ = z1 === z2 ? z1 + half : Math.max(z1, z2);
  for (let x = minX; x <= maxX; x++) {
    for (let z = minZ; z <= maxZ; z++) {
      townSetBlock(dimension, x, TOWN_BASE_Y, z, "minecraft:stone_bricks");
      townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:air");
    }
  }
}
function buildTownBuilding(dimension, cx, cz, width, depth, height, wall, roof, signText) {
  const x1 = cx - Math.floor(width / 2), x2 = cx + Math.floor(width / 2);
  const z1 = cz - Math.floor(depth / 2), z2 = cz + Math.floor(depth / 2);
  townFill(dimension, x1, TOWN_BASE_Y, z1, x2, TOWN_BASE_Y, z2, "minecraft:stone_bricks");
  for (let x = x1; x <= x2; x++) {
    for (let z = z1; z <= z2; z++) {
      const edge = x === x1 || x === x2 || z === z1 || z === z2;
      for (let y = TOWN_BASE_Y + 1; y <= TOWN_BASE_Y + height; y++) {
        const doorway = z === z2 && x === cx && y <= TOWN_BASE_Y + 2;
        townSetBlock(dimension, x, y, z, edge && !doorway ? wall : "minecraft:air");
      }
      if (x === x1 || x === x2 || z === z1 || z === z2) {
        townSetBlock(dimension, x, TOWN_BASE_Y + height + 1, z, roof);
      }
    }
  }
  for (let x = x1 + 1; x < x2; x++) {
    for (let z = z1 + 1; z < z2; z++) {
      townSetBlock(dimension, x, TOWN_BASE_Y + height + 1, z, roof);
    }
  }
  // 내부 조명과 간단한 가구
  townSetBlock(dimension, cx, TOWN_BASE_Y + 2, cz, "minecraft:lantern");
  townSetBlock(dimension, cx - 2, TOWN_BASE_Y + 1, cz - 1, "minecraft:barrel");
  townSetBlock(dimension, cx + 2, TOWN_BASE_Y + 1, cz - 1, "minecraft:barrel");
  townSetBlock(dimension, cx, TOWN_BASE_Y + 1, z2, "minecraft:air");
  townSetBlock(dimension, cx, TOWN_BASE_Y + 2, z2, "minecraft:air");
  return { x: cx, y: TOWN_BASE_Y + 1, z: cz };
}
function spawnTownNpc(dimension, shopId, x, z, name) {
  try {
    const y = TOWN_BASE_Y + 1;
    const existing = dimension.getEntities({ tags: [`town_npc_${shopId}`] });
    if (existing.length) return;
    const npc = dimension.spawnEntity("minecraft:villager_v2", { x: x + 0.5, y, z: z + 0.5 });
    npc.nameTag = `§6[${name}]§r`;
    npc.addTag(TOWN_NPC_TAG);
    npc.addTag(`town_npc_${shopId}`);
    npc.addTag("rpg_town_protected");
    npc.triggerEvent("minecraft:become_farmer");
  } catch (error) {
    console.warn(`[Town] NPC 생성 실패(${shopId}): ${error}`);
  }
}
function buildTownGenerator() {
  const dimension = world.getDimension("overworld");
  // 중앙 광장: 분수, 시계탑, 벤치, 조명
  townFill(dimension, -16, TOWN_BASE_Y, -16, 16, TOWN_BASE_Y, 16, "minecraft:stone_bricks");
  townFill(dimension, -6, TOWN_BASE_Y + 1, -6, 6, TOWN_BASE_Y + 1, 6, "minecraft:polished_andesite");
  townFill(dimension, -3, TOWN_BASE_Y + 2, -3, 3, TOWN_BASE_Y + 2, 3, "minecraft:water");
  townFill(dimension, -2, TOWN_BASE_Y + 2, -2, 2, TOWN_BASE_Y + 2, 2, "minecraft:water");
  townFill(dimension, -1, TOWN_BASE_Y + 3, -1, 1, TOWN_BASE_Y + 3, 1, "minecraft:water");
  // 시계탑은 광장 중심에서 살짝 동쪽으로 치우친 랜드마크
  townFill(dimension, 10, TOWN_BASE_Y + 1, -5, 13, TOWN_BASE_Y + 17, -2, "minecraft:stone_bricks");
  townFill(dimension, 9, TOWN_BASE_Y + 17, -6, 14, TOWN_BASE_Y + 18, -1, "minecraft:dark_oak_planks");
  townFill(dimension, 10, TOWN_BASE_Y + 19, -5, 13, TOWN_BASE_Y + 21, -2, "minecraft:glass");
  for (const [x, z] of [[-10,-10],[-10,10],[10,10],[-10,0],[0,-10],[0,10]]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:oak_slab");
    townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:lantern");
  }

  // 방사형 도로와 광장 연결
  buildTownRoad(dimension, 0, 16, 0, 88, 5);
  buildTownRoad(dimension, 0, -16, 0, -88, 5);
  buildTownRoad(dimension, 16, 0, 88, 0, 5);
  buildTownRoad(dimension, -16, 0, -88, 0, 5);
  buildTownRoad(dimension, -88, -24, 88, -24, 3);
  buildTownRoad(dimension, -88, 24, 88, 24, 3);

  // 길드와 여관
  buildTownBuilding(dimension, 0, -48, 19, 17, 8, "minecraft:bricks", "minecraft:dark_oak_planks", "길드");
  buildTownBuilding(dimension, 0, 48, 15, 13, 6, "minecraft:spruce_planks", "minecraft:dark_oak_planks", "여관");
  townSetBlock(dimension, -4, TOWN_BASE_Y + 1, -48, "minecraft:lectern");
  townSetBlock(dimension, 4, TOWN_BASE_Y + 1, -48, "minecraft:bookshelf");
  townSetBlock(dimension, -3, TOWN_BASE_Y + 1, 48, "minecraft:red_bed");
  townSetBlock(dimension, 3, TOWN_BASE_Y + 1, 48, "minecraft:campfire");

  // 상점 거리: 광물상, 농산물상, 음식상, 잡화상
  buildTownBuilding(dimension, 38, -28, 13, 11, 5, "minecraft:stone_bricks", "minecraft:oak_planks", "광물상");
  buildTownBuilding(dimension, 58, -28, 13, 11, 5, "minecraft:oak_planks", "minecraft:dark_oak_planks", "농산물상");
  buildTownBuilding(dimension, 38, 28, 13, 11, 5, "minecraft:bricks", "minecraft:dark_oak_planks", "음식상");
  buildTownBuilding(dimension, 58, 28, 13, 11, 5, "minecraft:spruce_planks", "minecraft:oak_planks", "잡화상");

  // 대장장이 작업장과 수리 전용 구역 (수리 기능 Lv.20 잠금)
  buildTownBuilding(dimension, -58, -35, 21, 17, 7, "minecraft:polished_deepslate", "minecraft:deepslate_tiles", "대장장이 작업장");
  buildTownBuilding(dimension, 64, 52, 13, 11, 5, "minecraft:stone_bricks", "minecraft:dark_oak_planks", "수리점");
  townSetBlock(dimension, -62, TOWN_BASE_Y + 1, -35, "minecraft:anvil");
  townSetBlock(dimension, -58, TOWN_BASE_Y + 1, -35, "minecraft:smithing_table");
  townSetBlock(dimension, -54, TOWN_BASE_Y + 1, -35, "minecraft:blast_furnace");
  townSetBlock(dimension, 58, TOWN_BASE_Y + 1, 49, "minecraft:anvil");
  townSetBlock(dimension, 62, TOWN_BASE_Y + 1, 49, "minecraft:grindstone");

  // 농부 전용 농장, 밭/관개수로/창고
  townFill(dimension, -90, TOWN_BASE_Y, 35, -45, TOWN_BASE_Y, 85, "minecraft:dirt");
  for (let x = -88; x <= -47; x++) {
    for (let z = 38; z <= 82; z++) {
      if (x % 7 === 0) townSetBlock(dimension, x, TOWN_BASE_Y, z, "minecraft:water");
      else townSetBlock(dimension, x, TOWN_BASE_Y, z, "minecraft:farmland");
    }
  }
  for (const [x,z,id] of [
    [-86,40,"minecraft:wheat"],[-80,40,"minecraft:carrots"],[-74,40,"minecraft:potatoes"],
    [-68,40,"minecraft:beetroots"],[-62,40,"minecraft:pumpkin"],[-56,40,"minecraft:melon"]
  ]) townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, id);
  buildTownBuilding(dimension, -68, 75, 13, 11, 5, "minecraft:spruce_planks", "minecraft:oak_planks", "농산물 창고");

  // 마을 입구와 장식
  for (const z of [-92, 92]) {
    townSetBlock(dimension, -4, TOWN_BASE_Y + 1, z, "minecraft:stone_bricks");
    townSetBlock(dimension, 4, TOWN_BASE_Y + 1, z, "minecraft:stone_bricks");
    townSetBlock(dimension, -4, TOWN_BASE_Y + 5, z, "minecraft:lantern");
    townSetBlock(dimension, 4, TOWN_BASE_Y + 5, z, "minecraft:lantern");
  }
  for (let x = -95; x <= 95; x += 10) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, -95, "minecraft:oak_leaves");
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, 95, "minecraft:oak_leaves");
  }

  // 상인 NPC
  spawnTownNpc(dimension, "mineral", 38, -22, "광물상");
  spawnTownNpc(dimension, "seeds", 58, -22, "농산물상");
  spawnTownNpc(dimension, "food", 38, 34, "음식상");
  spawnTownNpc(dimension, "general", 58, 34, "잡화상");
  spawnTownNpc(dimension, "inn", 0, 54, "여관 주인");
  spawnTownNpc(dimension, "repair", 66, 58, "수리 담당");
  spawnTownNpc(dimension, "guild", 0, -40, "길드 안내원");

  try { world.setDynamicProperty(TOWN_GENERATED_KEY, true); } catch {}
  console.warn("[Town] 200x200 중앙 마을 생성 완료");
}
function buildTownLampPost(dimension, x, z) {
  townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:stone_brick_wall");
  townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:stone_brick_wall");
  townSetBlock(dimension, x, TOWN_BASE_Y + 3, z, "minecraft:oak_fence");
  townSetBlock(dimension, x, TOWN_BASE_Y + 4, z, "minecraft:lantern");
}
function buildTownWindow(dimension, x, y, z) {
  townSetBlock(dimension, x, y, z, "minecraft:glass_pane");
  townSetBlock(dimension, x - 1, y, z, "minecraft:dark_oak_trapdoor");
  townSetBlock(dimension, x + 1, y, z, "minecraft:dark_oak_trapdoor");
}
function buildTownDecorativeTree(dimension, x, z, height = 5) {
  for (let y = 1; y <= height; y++) {
    townSetBlock(dimension, x, TOWN_BASE_Y + y, z, "minecraft:spruce_log");
  }
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      for (let dy = height - 1; dy <= height + 1; dy++) {
        if (Math.abs(dx) + Math.abs(dz) + Math.abs(dy - height) > 5) continue;
        townSetBlock(dimension, x + dx, TOWN_BASE_Y + dy, z + dz, "minecraft:spruce_leaves");
      }
    }
  }
  townSetBlock(dimension, x, TOWN_BASE_Y + height + 2, z, "minecraft:lantern");
}

function buildTownBench(dimension, x, z, facing = "north") {
  const stair = facing === "north" ? "minecraft:spruce_stairs" :
    facing === "south" ? "minecraft:spruce_stairs" :
    "minecraft:spruce_stairs";
  townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, stair);
  townSetBlock(dimension, x + 1, TOWN_BASE_Y + 1, z, stair);
  townSetBlock(dimension, x, TOWN_BASE_Y + 2, z - 1, "minecraft:oak_sign");
  townSetBlock(dimension, x + 1, TOWN_BASE_Y + 2, z - 1, "minecraft:oak_sign");
}

function buildTownPlanter(dimension, x, z) {
  townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:composter");
  townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:flowering_azalea_leaves");
  townSetBlock(dimension, x + 1, TOWN_BASE_Y + 1, z, "minecraft:barrel");
  townSetBlock(dimension, x + 1, TOWN_BASE_Y + 2, z, "minecraft:poppy");
}

function applyTownMedievalStyleUpgrade(dimension) {
  if (world.getDynamicProperty(TOWN_STYLE_VERSION_KEY) >= 6) return;
  // 기존 건물의 위치와 기능은 유지하고, 정면 창문·벽등·목재 장식만 덧붙인다.
  const fronts = [
    [0, -40, 0, 8], [0, 54, 0, 6],
    [38, -23, 5, 5], [58, -23, 5, 5],
    [38, 33, 5, 5], [58, 33, 5, 5],
    [-58, -27, 7, 7], [64, 57, 5, 5], [-68, 80, 5, 5]
  ];
  for (const [cx, z, halfWidth, height] of fronts) {
    const y = TOWN_BASE_Y + Math.max(3, Math.floor(height / 2));
    if (halfWidth >= 5) {
      buildTownWindow(dimension, cx - 3, y, z);
      buildTownWindow(dimension, cx + 3, y, z);
    }
    townSetBlock(dimension, cx, TOWN_BASE_Y + 3, z, "minecraft:lantern");
    townSetBlock(dimension, cx - halfWidth + 1, TOWN_BASE_Y + 2, z, "minecraft:stripped_spruce_log");
    townSetBlock(dimension, cx + halfWidth - 1, TOWN_BASE_Y + 2, z, "minecraft:stripped_spruce_log");
  }

  // 주요 도로 가장자리에 일정한 간격으로 가로등을 배치한다.
  for (const z of [-80, -60, -36, 36, 60, 80]) {
    buildTownLampPost(dimension, -4, z);
    buildTownLampPost(dimension, 4, z);
  }
  for (const x of [-80, -60, -36, 36, 60, 80]) {
    buildTownLampPost(dimension, x, -4);
    buildTownLampPost(dimension, x, 4);
  }

  // 시장 노점 거리: 상점 기능과 기존 상점 건물은 그대로 유지한다.
  for (const [cx, wool] of [[23, "minecraft:red_wool"], [30, "minecraft:yellow_wool"], [37, "minecraft:blue_wool"]]) {
    for (let x = cx - 2; x <= cx + 2; x++) {
      townSetBlock(dimension, x, TOWN_BASE_Y, -12, "minecraft:spruce_planks");
      townSetBlock(dimension, x, TOWN_BASE_Y, -8, "minecraft:spruce_planks");
    }
    for (let z = -12; z <= -8; z++) {
      townSetBlock(dimension, cx - 2, TOWN_BASE_Y, z, "minecraft:spruce_planks");
      townSetBlock(dimension, cx + 2, TOWN_BASE_Y, z, "minecraft:spruce_planks");
      townSetBlock(dimension, cx - 2, TOWN_BASE_Y + 1, z, "minecraft:oak_fence");
      townSetBlock(dimension, cx + 2, TOWN_BASE_Y + 1, z, "minecraft:oak_fence");
    }
    townFill(dimension, cx - 2, TOWN_BASE_Y + 3, -12, cx + 2, TOWN_BASE_Y + 3, -8, wool);
    townSetBlock(dimension, cx, TOWN_BASE_Y + 1, -10, "minecraft:barrel");
    townSetBlock(dimension, cx, TOWN_BASE_Y + 2, -10, "minecraft:lantern");
  }

  // 작은 정원과 휴식 공간. 농장·수리점·기존 도로 구역은 건드리지 않는다.
  townFill(dimension, 22, TOWN_BASE_Y, 34, 36, TOWN_BASE_Y, 48, "minecraft:moss_block");
  for (let x = 24; x <= 34; x += 5) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, 36, "minecraft:oak_leaves");
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, 46, "minecraft:oak_leaves");
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, 41, "minecraft:flowering_azalea_leaves");
  }
  for (const [x, z, flower] of [
    [23, 38, "minecraft:cornflower"], [27, 38, "minecraft:poppy"],
    [31, 38, "minecraft:azure_bluet"], [35, 38, "minecraft:dandelion"],
    [23, 44, "minecraft:oxeye_daisy"], [35, 44, "minecraft:allium"]
  ]) townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, flower);
  for (const x of [25, 33]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, 41, "minecraft:spruce_stairs");
    townSetBlock(dimension, x, TOWN_BASE_Y + 2, 41, "minecraft:lantern");
  }
  // 광장 분수 주변을 장식해 중앙 랜드마크를 더 뚜렷하게 만든다.
  for (const [x, z] of [[-5,-5],[-5,5],[5,-5],[5,5]]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:stone_brick_stairs");
    townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:lantern");
  }
  for (const [x, z] of [[-7,-7],[-7,7],[7,-7],[7,7]]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:chiseled_stone_bricks");
  }

  // 건물 지붕에 처마·굴뚝·깃발을 추가한다. 출입구와 NPC 위치는 비워 둔다.
  const roofDetails = [
    [-8,-48,8], [8,-48,8], [-7,48,6], [7,48,6],
    [32,-28,5], [44,-28,5], [52,-28,5], [64,-28,5],
    [32,28,5], [44,28,5], [52,28,5], [64,28,5],
    [-68,-35,7], [-48,-35,7], [58,52,5], [70,52,5],
    [-74,75,5], [-62,75,5]
  ];
  for (const [x, z, h] of roofDetails) {
    townSetBlock(dimension, x, TOWN_BASE_Y + h + 1, z, "minecraft:dark_oak_slab");
    townSetBlock(dimension, x, TOWN_BASE_Y + h + 2, z, "minecraft:campfire");
    townSetBlock(dimension, x, TOWN_BASE_Y + h + 3, z, "minecraft:stone_brick_wall");
  }

  // 상점 앞 화분과 벽등으로 거리의 생활감을 높인다.
  for (const [x, z] of [[32,-22],[44,-22],[52,-22],[64,-22],
    [32,34],[44,34],[52,34],[64,34],[-68,-25],[-48,-25],[58,58],[70,58]]) {
    buildTownPlanter(dimension, x, z);
  }

  // 광장과 외곽 빈 공간에 가로수·벤치를 배치한다.
  for (const [x, z] of [[78,-72],[-78,-72],[78,72],[-78,72]]) {
    buildTownDecorativeTree(dimension, x, z, 5);
  }
  for (const [x, z] of [[-12,-12],[12,-12],[-12,12],[12,12]]) {
    buildTownBench(dimension, x, z);
  }

  // 길드·여관·대장간 앞에 직업/휴식 구역을 구분하는 장식 기둥을 추가한다.
  for (const [x, z, banner] of [
    [-12,-48,"minecraft:blue_wool"], [12,-48,"minecraft:blue_wool"],
    [-10,48,"minecraft:red_wool"], [10,48,"minecraft:red_wool"],
    [-72,-35,"minecraft:orange_wool"], [-44,-35,"minecraft:orange_wool"]
  ]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 1, z, "minecraft:stone_brick_wall");
    townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:oak_fence");
    townSetBlock(dimension, x, TOWN_BASE_Y + 3, z, banner);
    townSetBlock(dimension, x, TOWN_BASE_Y + 4, z, "minecraft:lantern");
  }


  // v4: 물이 새지 않는 석조 분수와 상자형 건물 실루엣 개선
  // 분수 바닥과 가장자리를 먼저 비우고, 2블록 높이의 연속된 테두리로 물을 가둔다.
  townFill(dimension, -5, TOWN_BASE_Y + 1, -5, 5, TOWN_BASE_Y + 4, 5, "minecraft:air");
  townFill(dimension, -5, TOWN_BASE_Y + 1, -5, 5, TOWN_BASE_Y + 1, 5, "minecraft:polished_andesite");
  for (let x = -4; x <= 4; x++) {
    for (let z = -4; z <= 4; z++) {
      if (Math.abs(x) === 4 || Math.abs(z) === 4) {
        townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:stone_bricks");
        townSetBlock(dimension, x, TOWN_BASE_Y + 3, z, "minecraft:stone_brick_wall");
      } else {
        townSetBlock(dimension, x, TOWN_BASE_Y + 2, z, "minecraft:water");
      }
    }
  }
  // 중앙 조각상 받침은 수면 위로 올리고, 물은 테두리 안쪽 한 층에만 둔다.
  townFill(dimension, -1, TOWN_BASE_Y + 2, -1, 1, TOWN_BASE_Y + 2, 1, "minecraft:stone_bricks");
  townFill(dimension, -1, TOWN_BASE_Y + 3, -1, 1, TOWN_BASE_Y + 3, 1, "minecraft:chiseled_stone_bricks");
  townSetBlock(dimension, 0, TOWN_BASE_Y + 4, 0, "minecraft:sea_lantern");
  for (const [x, z] of [[-4,-4],[-4,4],[4,-4],[4,4]]) {
    townSetBlock(dimension, x, TOWN_BASE_Y + 4, z, "minecraft:lantern");
  }

  // 건물마다 넓은 처마와 층층이 올라가는 지붕을 얹어 평평한 상자 형태를 깨뜨린다.
  const townBuildings = [
    [0,-48,19,17,8,"minecraft:dark_oak_planks","minecraft:spruce_slab"],
    [0,48,15,13,6,"minecraft:dark_oak_planks","minecraft:spruce_slab"],
    [38,-28,13,11,5,"minecraft:dark_oak_planks","minecraft:oak_slab"],
    [58,-28,13,11,5,"minecraft:spruce_planks","minecraft:dark_oak_slab"],
    [38,28,13,11,5,"minecraft:dark_oak_planks","minecraft:brick_slab"],
    [58,28,13,11,5,"minecraft:oak_planks","minecraft:spruce_slab"],
    [-58,-35,21,17,7,"minecraft:deepslate_tiles","minecraft:deepslate_tile_slab"],
    [64,52,13,11,5,"minecraft:dark_oak_planks","minecraft:stone_brick_slab"],
    [-68,75,13,11,5,"minecraft:oak_planks","minecraft:spruce_slab"]
  ];
  for (const [cx, cz, width, depth, height, trim, roof] of townBuildings) {
    const halfW = Math.floor(width / 2);
    const halfD = Math.floor(depth / 2);
    const x1 = cx - halfW, x2 = cx + halfW;
    const z1 = cz - halfD, z2 = cz + halfD;
    // 굵은 모서리 기둥과 하단 띠로 벽면에 깊이감을 준다.
    for (const [x,z] of [[x1,z1],[x1,z2],[x2,z1],[x2,z2]]) {
      for (let y = 1; y <= height; y++) {
        townSetBlock(dimension, x, TOWN_BASE_Y + y, z, trim);
      }
    }
    for (let x = x1 + 1; x < x2; x++) {
      townSetBlock(dimension, x, TOWN_BASE_Y + 1, z1, trim);
      townSetBlock(dimension, x, TOWN_BASE_Y + 1, z2, trim);
    }
    // 3단 축소 지붕: 처마가 벽보다 넓고 꼭대기로 갈수록 좁아진다.
    for (let tier = 0; tier < 3; tier++) {
      const rx1 = x1 - 1 + tier;
      const rx2 = x2 + 1 - tier;
      const rz1 = z1 - 1 + tier;
      const rz2 = z2 + 1 - tier;
      const roofY = TOWN_BASE_Y + height + 1 + tier;
      for (let x = rx1; x <= rx2; x++) {
        for (let z = rz1; z <= rz2; z++) {
          townSetBlock(dimension, x, roofY, z, roof);
        }
      }
    }
    // 지붕 꼭대기 능선과 양 끝 장식
    townFill(dimension, cx - 1, TOWN_BASE_Y + height + 4, cz, cx + 1, TOWN_BASE_Y + height + 4, cz, trim);
    townSetBlock(dimension, cx, TOWN_BASE_Y + height + 5, cz, "minecraft:lantern");
    // 정면 현관 위 목재 박공 장식
    townSetBlock(dimension, cx, TOWN_BASE_Y + height, z2 + 1, trim);
    townSetBlock(dimension, cx - 1, TOWN_BASE_Y + height - 1, z2 + 1, trim);
    townSetBlock(dimension, cx + 1, TOWN_BASE_Y + height - 1, z2 + 1, trim);
  }


  // v5: 마을 전체를 중세 판타지 마을처럼 보이도록 재구성하는 외관 패스.
  // 상점/NPC/건물의 기준 좌표와 기능 블록은 옮기지 않는다.
  const detailedBuildings = [
    [0,-48,19,17,8,"minecraft:dark_oak_planks","minecraft:spruce_planks"],
    [0,48,15,13,6,"minecraft:dark_oak_planks","minecraft:dark_oak_planks"],
    [38,-28,13,11,5,"minecraft:dark_oak_planks","minecraft:oak_planks"],
    [58,-28,13,11,5,"minecraft:spruce_planks","minecraft:dark_oak_planks"],
    [38,28,13,11,5,"minecraft:dark_oak_planks","minecraft:brick_block"],
    [58,28,13,11,5,"minecraft:oak_planks","minecraft:spruce_planks"],
    [-58,-35,21,17,7,"minecraft:deepslate_tiles","minecraft:deepslate_tiles"],
    [64,52,13,11,5,"minecraft:dark_oak_planks","minecraft:stone_bricks"],
    [-68,75,13,11,5,"minecraft:oak_planks","minecraft:spruce_planks"]
  ];
  for (const [cx,cz,width,depth,height,frame,roof] of detailedBuildings) {
    const x1=cx-Math.floor(width/2), x2=cx+Math.floor(width/2);
    const z1=cz-Math.floor(depth/2), z2=cz+Math.floor(depth/2);
    // 기존 평지붕 위에 층층이 좁아지는 높은 박공지붕 능선을 만든다.
    townFill(dimension,x1-1,TOWN_BASE_Y+height+1,z1-1,x2+1,TOWN_BASE_Y+height+5,z2+1,"minecraft:air");
    for(let tier=0;tier<5;tier++){
      const left=x1-1+tier, right=x2+1-tier;
      if(left>right) break;
      const roofY=TOWN_BASE_Y+height+1+tier;
      townFill(dimension,left,roofY,z1-1,right,roofY,z2+1,roof);
      townSetBlock(dimension,left,roofY,z1-1,frame);
      townSetBlock(dimension,right,roofY,z1-1,frame);
      townSetBlock(dimension,left,roofY,z2+1,frame);
      townSetBlock(dimension,right,roofY,z2+1,frame);
    }
    // 정면 박공 테두리와 작은 다락 창문.
    for(let dx=-2;dx<=2;dx++){
      const y=TOWN_BASE_Y+height+1+Math.max(0,2-Math.abs(dx));
      townSetBlock(dimension,cx+dx,y,z2+1,frame);
    }
    townSetBlock(dimension,cx,TOWN_BASE_Y+height+2,z2+1,"minecraft:glass_pane");
    // 건물 모서리의 목재 기둥과 하부 석재 기단을 강조.
    for(const [x,z] of [[x1,z1],[x1,z2],[x2,z1],[x2,z2]]){
      townFill(dimension,x,TOWN_BASE_Y+1,z,x,TOWN_BASE_Y+height,z,frame);
      townSetBlock(dimension,x,TOWN_BASE_Y+1,z,"minecraft:stone_bricks");
    }
    // 후면과 측면에도 창문을 내어 어느 방향에서 봐도 입면이 단조롭지 않게 한다.
    const windowY=TOWN_BASE_Y+Math.max(3,Math.floor(height/2));
    for(const x of [cx-2,cx+2]){
      townSetBlock(dimension,x,windowY,z1,"minecraft:glass_pane");
      townSetBlock(dimension,x,windowY,z2,"minecraft:glass_pane");
    }
    for(const z of [cz-2,cz+2]){
      townSetBlock(dimension,x1,windowY,z,"minecraft:glass_pane");
      townSetBlock(dimension,x2,windowY,z,"minecraft:glass_pane");
    }
    // 처마 아래 따뜻한 벽등.
    townSetBlock(dimension,x1+1,TOWN_BASE_Y+height-1,z2+1,"minecraft:lantern");
    townSetBlock(dimension,x2-1,TOWN_BASE_Y+height-1,z2+1,"minecraft:lantern");
    // 지붕 뒤쪽 굴뚝과 연기 장식.
    const chimneyX=x2-1, chimneyZ=z1+2;
    townFill(dimension,chimneyX,TOWN_BASE_Y+height+2,chimneyZ,chimneyX+1,TOWN_BASE_Y+height+4,chimneyZ+1,"minecraft:bricks");
    townSetBlock(dimension,chimneyX,TOWN_BASE_Y+height+5,chimneyZ,"minecraft:campfire");
  }

  // 상점마다 서로 다른 차양과 진열대를 만들어 시장 거리의 개성을 살린다.
  const shopFronts=[
    [38,-22,"minecraft:yellow_wool","minecraft:barrel"],
    [58,-22,"minecraft:lime_wool","minecraft:hay_block"],
    [38,34,"minecraft:red_wool","minecraft:smoker"],
    [58,34,"minecraft:blue_wool","minecraft:chest"]
  ];
  for(const [cx,z,awning,display] of shopFronts){
    for(let x=cx-3;x<=cx+3;x++){
      townSetBlock(dimension,x,TOWN_BASE_Y+4,z,awning);
      townSetBlock(dimension,x,TOWN_BASE_Y+3,z,"minecraft:oak_fence");
    }
    townSetBlock(dimension,cx-2,TOWN_BASE_Y+1,z+1,display);
    townSetBlock(dimension,cx+2,TOWN_BASE_Y+1,z+1,"minecraft:barrel");
    townSetBlock(dimension,cx,TOWN_BASE_Y+1,z+1,"minecraft:oak_slab");
    townSetBlock(dimension,cx,TOWN_BASE_Y+2,z+1,"minecraft:lantern");
  }

  // 광장 바닥에 테두리·방향 무늬를 넣고, 분수로 이어지는 보행 동선을 강조한다.
  for(let i=-15;i<=15;i++){
    for(const edge of [-15,15]){
      townSetBlock(dimension,i,TOWN_BASE_Y,edge,"minecraft:polished_andesite");
      townSetBlock(dimension,edge,TOWN_BASE_Y,i,"minecraft:polished_andesite");
    }
  }
  for(let k=-2;k<=2;k++){
    townSetBlock(dimension,k,TOWN_BASE_Y,8,"minecraft:stone_bricks");
    townSetBlock(dimension,k,TOWN_BASE_Y,-8,"minecraft:stone_bricks");
    townSetBlock(dimension,8,TOWN_BASE_Y,k,"minecraft:stone_bricks");
    townSetBlock(dimension,-8,TOWN_BASE_Y,k,"minecraft:stone_bricks");
  }
  // 분수 주변은 낮은 화단과 꽃, 좌석으로 둘러싸되 물통과 스폰 동선은 막지 않는다.
  for(const [x,z] of [[-8,-5],[8,-5],[-8,5],[8,5]]){
    townFill(dimension,x,TOWN_BASE_Y+1,z,x+2,TOWN_BASE_Y+1,z+2,"minecraft:moss_block");
    townSetBlock(dimension,x,TOWN_BASE_Y+2,z,"minecraft:flowering_azalea_leaves");
    townSetBlock(dimension,x+1,TOWN_BASE_Y+2,z+1,"minecraft:poppy");
    townSetBlock(dimension,x+2,TOWN_BASE_Y+2,z+2,"minecraft:lantern");
  }

  // 길목의 생활 소품: 우물, 수레, 통, 건초 더미, 게시판.
  // 기존 도로 중심선과 NPC의 생성 좌표는 비워 둔다.
  const streetProps=[
    [-18,-34,"minecraft:barrel"],[18,-34,"minecraft:composter"],
    [-18,34,"minecraft:hay_block"],[18,34,"minecraft:barrel"],
    [-42,-18,"minecraft:cartography_table"],[-42,18,"minecraft:loom"],
    [74,-18,"minecraft:hay_block"],[74,18,"minecraft:barrel"],
    [-74,-52,"minecraft:composter"],[-74,52,"minecraft:barrel"],
    [24,-58,"minecraft:bookshelf"],[24,58,"minecraft:flower_pot"]
  ];
  for(const [x,z,id] of streetProps){
    townSetBlock(dimension,x,TOWN_BASE_Y+1,z,id);
    townSetBlock(dimension,x+1,TOWN_BASE_Y+1,z,"minecraft:oak_slab");
    townSetBlock(dimension,x,TOWN_BASE_Y+2,z+1,"minecraft:lantern");
  }

  // 외곽 길목을 따라 나무와 울타리 화단을 늘려 빈 땅을 줄인다.
  for(const [x,z] of [
    [-82,-48],[-82,48],[82,-48],[82,48],
    [-48,-82],[48,-82],[-48,82],[48,82],
    [-28,-68],[28,-68],[-28,68],[28,68]
  ]) buildTownDecorativeTree(dimension,x,z,6);
  for(const [x,z] of [[-24,-20],[24,-20],[-24,20],[24,20],[-56,0],[56,0]]){
    townSetBlock(dimension,x,TOWN_BASE_Y+1,z,"minecraft:stone_brick_wall");
    townSetBlock(dimension,x+1,TOWN_BASE_Y+1,z,"minecraft:stone_brick_wall");
    townSetBlock(dimension,x,TOWN_BASE_Y+2,z,"minecraft:oak_leaves");
    townSetBlock(dimension,x+1,TOWN_BASE_Y+2,z,"minecraft:flowering_azalea_leaves");
  }

  // v6: 건물의 평면적인 외관을 실제 돌출/후퇴 구조로 바꾼다.
  // 기존 건물 좌표, 내부 기능 블록, NPC 위치와 도로는 유지한다.
  const depthBuildings = [
    [0,-48,19,17,8,"minecraft:dark_oak_log","minecraft:stone_bricks"],
    [0,48,15,13,6,"minecraft:spruce_log","minecraft:stone_bricks"],
    [38,-28,13,11,5,"minecraft:dark_oak_log","minecraft:stone_bricks"],
    [58,-28,13,11,5,"minecraft:spruce_log","minecraft:stone_bricks"],
    [38,28,13,11,5,"minecraft:dark_oak_log","minecraft:stone_bricks"],
    [58,28,13,11,5,"minecraft:oak_log","minecraft:stone_bricks"],
    [-58,-35,21,17,7,"minecraft:deepslate_bricks","minecraft:polished_deepslate"],
    [64,52,13,11,5,"minecraft:dark_oak_log","minecraft:stone_bricks"],
    [-68,75,13,11,5,"minecraft:oak_log","minecraft:stone_bricks"]
  ];

  for (const [cx,cz,width,depth,height,beam,base] of depthBuildings) {
    const x1=cx-Math.floor(width/2), x2=cx+Math.floor(width/2);
    const z1=cz-Math.floor(depth/2), z2=cz+Math.floor(depth/2);
    const eaveY=TOWN_BASE_Y+height;

    // 외벽보다 한 칸 돌출된 석재 기단.
    townFill(dimension,x1-1,TOWN_BASE_Y,z1-1,x2+1,TOWN_BASE_Y,z2+1,base);
    townFill(dimension,x1-1,TOWN_BASE_Y+1,z1-1,x2+1,TOWN_BASE_Y+1,z2+1,"minecraft:stone_bricks");

    // 굵은 모서리·중앙 기둥과 벽 상하 띠로 입면을 입체화.
    for (const x of [x1,x1+Math.floor(width/2),x2]) {
      for (const z of [z1,z2]) {
        townFill(dimension,x,TOWN_BASE_Y+1,z,x,eaveY,z,beam);
      }
    }
    for (const z of [z1,z2]) {
      for (let x=x1+1;x<x2;x++) {
        townSetBlock(dimension,x,TOWN_BASE_Y+1,z,base);
        townSetBlock(dimension,x,eaveY-1,z,beam);
      }
    }

    // 정면 현관은 벽을 안쪽으로 파고 좌우 기둥과 돌출 처마를 둔다.
    const porchZ=z2+1;
    townFill(dimension,cx-2,TOWN_BASE_Y+1,z2,cx+2,TOWN_BASE_Y+3,z2,"minecraft:air");
    for (const x of [cx-2,cx+2]) {
      townFill(dimension,x,TOWN_BASE_Y+1,porchZ,x,TOWN_BASE_Y+4,porchZ,beam);
    }
    townFill(dimension,cx-3,TOWN_BASE_Y+4,porchZ,cx+3,TOWN_BASE_Y+4,porchZ+1,beam);
    townFill(dimension,cx-3,TOWN_BASE_Y+5,porchZ,cx+3,TOWN_BASE_Y+5,porchZ+1,"minecraft:stone_brick_stairs");

    // 창문 테두리와 창턱을 벽보다 앞으로 돌출시킨다.
    const wy=TOWN_BASE_Y+Math.max(3,Math.floor(height/2));
    for (const x of [cx-4,cx+4]) {
      townSetBlock(dimension,x,wy-1,porchZ,"minecraft:stone_bricks");
      townSetBlock(dimension,x,wy,porchZ,"minecraft:glass_pane");
      townSetBlock(dimension,x,wy+1,porchZ,beam);
      townSetBlock(dimension,x-1,wy,porchZ,beam);
      townSetBlock(dimension,x+1,wy,porchZ,beam);
    }

    // 벽 위의 지붕만 다시 쌓아 처마-중간 경사-능선의 박공지붕 실루엣을 만든다.
    townFill(dimension,x1-2,eaveY+1,z1-2,x2+2,eaveY+6,z2+2,"minecraft:air");
    for (let tier=0;tier<4;tier++) {
      const roofY=eaveY+1+tier;
      const rx1=x1-2+tier, rx2=x2+2-tier;
      townFill(dimension,rx1,roofY,z1-2,rx2,roofY,z2+2,"minecraft:spruce_planks");
      townFill(dimension,rx1,roofY,z1-2,rx1,roofY,z2+2,beam);
      townFill(dimension,rx2,roofY,z1-2,rx2,roofY,z2+2,beam);
    }
    townFill(dimension,cx-1,eaveY+5,z1-1,cx+1,eaveY+5,z2+1,beam);
    townSetBlock(dimension,cx,eaveY+6,cz,"minecraft:lantern");
  }

  // 시계탑은 기존 좌표에 석재 하부·목재 상부·돌출된 네 면 시계판을 더한다.
  townFill(dimension,9,TOWN_BASE_Y+1,-6,14,TOWN_BASE_Y+4,-1,"minecraft:stone_bricks");
  townFill(dimension,10,TOWN_BASE_Y+5,-5,13,TOWN_BASE_Y+15,-2,"minecraft:spruce_planks");
  for (const [x,z,dx,dz] of [
    [11,-6,0,-1],[11,-1,0,1],[9,-3,-1,0],[14,-3,1,0]
  ]) {
    townSetBlock(dimension,x,TOWN_BASE_Y+10,z,"minecraft:gold_block");
    townSetBlock(dimension,x+dx,TOWN_BASE_Y+10,z+dz,"minecraft:gold_block");
  }
  townFill(dimension,9,TOWN_BASE_Y+16,-6,14,TOWN_BASE_Y+16,-1,"minecraft:dark_oak_planks");
  townFill(dimension,10,TOWN_BASE_Y+17,-5,13,TOWN_BASE_Y+17,-2,"minecraft:spruce_planks");
  townFill(dimension,11,TOWN_BASE_Y+18,-4,12,TOWN_BASE_Y+18,-3,"minecraft:dark_oak_planks");
  for (const [x,z] of [[9,-6],[14,-6],[9,-1],[14,-1]]) {
    townSetBlock(dimension,x,TOWN_BASE_Y+5,z,"minecraft:stone_brick_wall");
    townSetBlock(dimension,x,TOWN_BASE_Y+6,z,"minecraft:lantern");
  }

  world.setDynamicProperty(TOWN_STYLE_VERSION_KEY, 6);
  console.warn("[Town] 마을 입체 건축·박공지붕·시계탑 v6 업그레이드 완료");
}

function findTownSurfaceY(dimension) {
  for (let y = 319; y >= -63; y--) {
    try {
      const block = dimension.getBlock({ x: 0, y, z: 0 });
      if (block && block.typeId !== "minecraft:air" && block.typeId !== "minecraft:water" && block.typeId !== "minecraft:lava") return y + 1;
    } catch {}
  }
  return 70;
}
function startTownGeneration() {
  try {
    if (world.getDynamicProperty(TOWN_GENERATED_KEY) === true) {
      const savedY = world.getDynamicProperty(TOWN_BASE_Y_KEY);
      if (typeof savedY === "number") TOWN_BASE_Y = savedY;
      if (world.getDynamicProperty(TOWN_STYLE_VERSION_KEY) !== 6) {
        const dimension = world.getDimension("overworld");
        system.runTimeout(() => {
          try { applyTownMedievalStyleUpgrade(dimension); }
          catch (error) { console.warn(`[Town] 외관 업그레이드 실패: ${error}`); }
        }, 80);
      }
      return;
    }
    if (TOWN_GENERATION_RUNNING) return;
    TOWN_GENERATION_RUNNING = true;
    const dimension = world.getDimension("overworld");
    // 생성 중 오류가 나면 다음 접속 때 재시도할 수 있도록 마지막에 완료 플래그를 기록한다.
    system.runTimeout(() => {
      try {
        TOWN_BASE_Y = findTownSurfaceY(dimension);
        world.setDynamicProperty(TOWN_BASE_Y_KEY, TOWN_BASE_Y);
        buildTownGenerator();
        applyTownMedievalStyleUpgrade(dimension);
      } catch (error) {
        TOWN_GENERATION_RUNNING = false;
        console.warn(`[Town] 마을 생성 실패: ${error}`);
      }
    }, 60);
  } catch (error) {
    console.warn(`[Town] 생성 예약 실패: ${error}`);
  }
}

function teleportToTown(player) {
  try {
    player.teleport({ x: 0.5, y: TOWN_BASE_Y + 2, z: 12.5 }, {
      dimension: world.getDimension("overworld"),
      facingLocation: { x: 0.5, y: TOWN_BASE_Y + 2, z: 0.5 }
    });
    player.sendMessage("§a[마을 귀환] §f중앙 마을 광장으로 이동했습니다.");
  } catch (error) {
    player.sendMessage("§c마을 귀환에 실패했습니다. 잠시 후 다시 시도하세요.");
    console.warn(`[Town] 귀환 실패: ${error}`);
  }
}

function handleTownFirstSpawn(player, initialSpawn) {
  if (!initialSpawn) return;
  startTownGeneration();
  system.runTimeout(() => {
    try {
      teleportToTown(player);
    } catch {}
  }, 80);
}

function showTownBalance(player) {
  player.sendMessage(`§6[보유 자금] §e${getTownMoney(player)}G`);
}
function getItemCount(inventory, typeId) {
  let count = 0;
  for (let i = 0; i < inventory.size; i++) {
    const item = inventory.getItem(i);
    if (item?.typeId === typeId) count += item.amount;
  }
  return count;
}
function removeItemsFromInventory(inventory, typeId, amount) {
  if (getItemCount(inventory, typeId) < amount) return false;
  let remaining = amount;
  for (let i = 0; i < inventory.size && remaining > 0; i++) {
    const item = inventory.getItem(i);
    if (!item || item.typeId !== typeId) continue;
    const take = Math.min(remaining, item.amount);
    if (take === item.amount) inventory.setItem(i, undefined);
    else {
      item.amount -= take;
      inventory.setItem(i, item);
    }
    remaining -= take;
  }
  return remaining === 0;
}
function showTownTradeQuantity(player, shopId, mode, itemData) {
  const [typeId, name, basePrice, customName] = itemData;
  const inventory = player.getComponent("minecraft:inventory")?.container;
  if (!inventory) return;
  const marketItem = getTownMarketItem(shopId, typeId);
  const count = mode === "buy" ? marketItem.stock : getItemCount(inventory, typeId);
  const price = getTownItemPrice(shopId, typeId, basePrice);
  const form = new ActionFormData()
    .title(TOWN_SHOPS[shopId].title + " · " + name)
    .body(mode === "buy"
      ? "가격: §e" + price + "G§r / 1개\n재고: §f" + count + "개\n보유 자금: §6" + getTownMoney(player) + "G"
      : "매입가: §e" + price + "G§r / 1개\n보유 수량: §f" + count + "개");
  form.button("1개");
  form.button("5개");
  form.button("10개");
  form.button("전부");
  form.button("취소");
  form.show(player).then(result => {
    if (result.canceled || result.selection === 4) return;
    const amount = result.selection === 0 ? 1 :
      result.selection === 1 ? 5 :
      result.selection === 2 ? 10 : count;
    if (amount < 1) return;
    const total = price * amount;
    if (mode === "buy") {
      if (marketItem.stock < amount) {
        player.sendMessage("§c상점 재고가 부족합니다.");
        return;
      }
      if (getTownMoney(player) < total) {
        player.sendMessage("§c자금이 부족합니다.");
        return;
      }
      const purchasedItem = new ItemStack(typeId, amount);
      if (customName) purchasedItem.nameTag = customName;
      const leftover = inventory.addItem(purchasedItem);
      if (leftover) {
        player.sendMessage("§c인벤토리 공간이 부족합니다.");
        return;
      }
      changeTownMoney(player, -total);
      recordTownTrade(shopId, typeId, amount, "buy");
      player.sendMessage("§a구매 완료: " + name + " x" + amount + " · -" + total + "G");
    } else {
      if (count < amount) {
        player.sendMessage("§c판매할 아이템 수량이 부족합니다.");
        return;
      }
      if (!removeItemsFromInventory(inventory, typeId, amount)) return;
      changeTownMoney(player, total);
      recordTownTrade(shopId, typeId, amount, "sell");
      player.sendMessage("§a판매 완료: " + name + " x" + amount + " · +" + total + "G");
    }
  });
}
function showTownShopMenu(player, shopId, mode = "main") {
  const shop = TOWN_SHOPS[shopId];
  if (!shop) return;
  if (shopId === "seeds" && getJob(player) !== "farmer" && mode === "sell") {
    player.sendMessage("§c농산물상에는 농부만 농산물을 판매할 수 있습니다.");
    return;
  }
  if (mode === "main") {
    const form = new ActionFormData().title(`§6${shop.title}`)
      .body(`${shop.greeting}\n\n보유 자금: §e${getTownMoney(player)}G`);
    if (shop.sells.length) form.button("§a물품 구매");
    if (shop.buys.length) form.button("§e물품 판매");
    if (shopId === "general") form.button("§d탐험 지도 열람");
    form.button("§7닫기");
    form.show(player).then(r => {
      if (r.canceled) return;
      let index = 0;
      if (shop.sells.length) {
        if (r.selection === index++) { showTownShopMenu(player, shopId, "buy"); return; }
      }
      if (shop.buys.length) {
        if (r.selection === index++) { showTownShopMenu(player, shopId, "sell"); return; }
      }
      if (shopId === "general" && r.selection === index) {
        showExplorerMapAccess(player);
      }
    });
    return;
  }
  const items = mode === "buy" ? shop.sells : shop.buys;
  if (!items.length) return;
  const form = new ActionFormData().title(`§6${shop.title} · ${mode === "buy" ? "구매" : "판매"}`)
    .body(mode === "buy" ? "구매할 품목을 선택하세요." : "판매할 품목을 선택하세요.");
  for (const [id, name, price] of items) {
    const shownPrice = getTownItemPrice(shopId, id, price);
    const stockText = mode === "buy" ? " · 재고 " + getTownMarketItem(shopId, id).stock : "";
    form.button(`${name}\n§e${shownPrice}G / 개${stockText}`);
  }
  form.button("§7뒤로");
  form.show(player).then(r => {
    if (r.canceled) return;
    if (r.selection === items.length) { showTownShopMenu(player, shopId); return; }
    if (items[r.selection]) showTownTradeQuantity(player, shopId, mode, items[r.selection]);
  });
}

function showInnMenu(player) {
  const fatigue = typeof getFatigueState === "function" ? getFatigueState(player).value : 0;
  const cost = 10;
  const form = new ActionFormData().title("§6여관")
    .body(`휴식하면 피로도를 100 회복합니다.\n현재 피로도: §e${Math.round(fatigue)} / 100\n이용료: §6${cost}G`)
    .button("§a휴식하기")
    .button("§7나가기");
  form.show(player).then(r => {
    if (r.canceled || r.selection !== 0) return;
    if (getTownMoney(player) < cost) {
      player.sendMessage("§c여관 이용료 10G가 필요합니다.");
      return;
    }
    changeTownMoney(player, -cost);
    if (typeof setPlayerFatigue === "function") setPlayerFatigue(player, 0);
    else {
      const state = getFatigueState(player);
      state.value = 0;
      state.exhaustionTicks = 0;
      if (typeof saveFatigueData === "function") saveFatigueData();
    }
    player.sendMessage("§a여관에서 충분히 휴식했습니다. 피로도가 회복되었습니다.");
  });
}

function showRepairNpc(player) {
  if (getJob(player) !== "smith" || getJobLevel(player, "smith") < 20) {
    player.sendMessage("§c수리점은 대장장이 Lv.20 '장비 수리 기술' 해금 후 이용할 수 있습니다.");
    return;
  }
  player.sendMessage("§a장비 수리 기술이 해금되었습니다. 수리점 내 모루와 숫돌을 이용하세요.");
}
function showExplorerMapAccess(player) {
  const data = loadExplorerMapData();
  const creators = Object.keys(data).filter(id => id !== player.id && data[id]);
  const own = Boolean(data[player.id]);
  const form = new ActionFormData().title("§d탐험 지도")
    .body("탐험가가 방문한 지역이 기록된 지도입니다. 다른 탐험가의 지도 이용권은 40G입니다.");
  if (own) form.button("§a내 탐험 지도 · " + (data[player.id].cells?.length || 0) + "구역");
  for (const id of creators) {
    const shared = (data[id].shared || []).includes(player.id);
    form.button((shared ? "§a열람" : "§e40G 구매") + " · 탐험가 지도 (" + (data[id].cells?.length || 0) + "구역)");
  }
  form.button("§7닫기");
  form.show(player).then(result => {
    if (result.canceled) return;
    if (own && result.selection === 0) {
      showExplorerMap(player, player.id);
      return;
    }
    const creator = creators[result.selection - (own ? 1 : 0)];
    if (!creator) return;
    const row = data[creator];
    if ((row.shared || []).includes(player.id)) {
      showExplorerMap(player, creator);
      return;
    }
    if (getTownMoney(player) < 40) {
      player.sendMessage("§c탐험 지도 이용권은 40G입니다.");
      return;
    }
    changeTownMoney(player, -40);
    if (!Array.isArray(row.shared)) row.shared = [];
    row.shared.push(player.id);
    saveExplorerMapData(data);
    player.sendMessage("§a탐험 지도 이용권을 구매했습니다.");
    showExplorerMap(player, creator);
  });
}
function loadExplorerMapData() {
  try {
    const raw = world.getDynamicProperty(TOWN_MAP_KEY);
    return typeof raw === "string" && raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}
function saveExplorerMapData(data) {
  try { world.setDynamicProperty(TOWN_MAP_KEY, JSON.stringify(data)); } catch {}
}
function showExplorerMap(player, creatorId) {
  const data = loadExplorerMapData();
  const map = data[creatorId];
  if (!map) return;
  const cells = new Set(map.cells || []);
  const centerX = Math.floor(player.location.x / 32);
  const centerZ = Math.floor(player.location.z / 32);
  const rows = [];
  for (let dz = -8; dz <= 8; dz++) {
    let line = "";
    for (let dx = -16; dx <= 16; dx++) {
      const key = `${centerX + dx},${centerZ + dz}`;
      line += cells.has(key) ? "§a■" : "§0·";
    }
    rows.push(line);
  }
  const form = new ActionFormData().title("§d탐험가 지도")
    .body(`§7초록색: 탐험가가 방문한 구역 / 회색: 미탐험\n§7지도 제작자 ID: ${creatorId}\n\n${rows.join("\n")}`)
    .button("§7닫기");
  form.show(player).catch(() => {});
}
function showGuildMenu(player) {
  const form = new ActionFormData().title("§6모험가 길드")
    .body(`직업: ${getJob(player) ? JOB_INFO[getJob(player)].name : "미선택"}\n보유 자금: §e${getTownMoney(player)}G\n\n직업 선택 종이를 사용하면 직업 메뉴를 열 수 있습니다.`)
    .button("§e직업 메뉴 열기")
    .button("§6보유 자금 확인")
    .button("§7닫기");
  form.show(player).then(r => {
    if (r.canceled) return;
    if (r.selection === 0) showJobSelectMenu(player);
    if (r.selection === 1) showTownBalance(player);
  });
}

// 직업 선택 성공 시 최초 1회 30G 지급
// 기존 setJob()에서 호출한다.


// Town NPC interactions and player services
function openTownNpcMenu(player, target) {
  const tags = target.getTags();
  if (tags.includes("town_npc_mineral")) showTownShopMenu(player, "mineral");
  else if (tags.includes("town_npc_seeds")) showTownShopMenu(player, "seeds");
  else if (tags.includes("town_npc_food")) showTownShopMenu(player, "food");
  else if (tags.includes("town_npc_general")) showTownShopMenu(player, "general");
  else if (tags.includes("town_npc_inn")) showInnMenu(player);
  else if (tags.includes("town_npc_repair")) showRepairNpc(player);
  else if (tags.includes("town_npc_guild")) showGuildMenu(player);
}
world.beforeEvents.playerInteractWithEntity.subscribe((event) => {
  const player = event.player;
  const target = event.target;
  if (!player || !target || !target.hasTag(TOWN_NPC_TAG)) return;
  event.cancel = true;
  system.run(() => {
    try { openTownNpcMenu(player, target); } catch {}
  });
});

system.runInterval(() => {
  let changed = false;
  const data = loadExplorerMapData();
  for (const player of world.getAllPlayers()) {
    if (getJob(player) !== "explorer") continue;
    const x = Math.floor(player.location.x / 32);
    const z = Math.floor(player.location.z / 32);
    if (!data[player.id]) data[player.id] = { cells: [], shared: [] };
    if (!Array.isArray(data[player.id].cells)) data[player.id].cells = [];
    const key = x + "," + z;
    if (!data[player.id].cells.includes(key)) {
      data[player.id].cells.push(key);
      changed = true;
      player.sendMessage("§d[탐험 지도] §f새로운 지역이 지도에 기록되었습니다.");
    }
  }
  if (changed) saveExplorerMapData(data);
}, 20);

world.beforeEvents.playerPlaceBlock.subscribe((event) => {
  if (!isTownFarmLocation(event.block.location)) return;
  if (getJob(event.player) !== "farmer") {
    event.cancel = true;
    notify(event.player, "§c[농부 전용 구역] 이 농장은 농부만 이용할 수 있습니다.");
  }
});

world.afterEvents.playerSpawn.subscribe((event) => {
  if (event.initialSpawn) handleTownFirstSpawn(event.player, true);
});

world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
  if (!isTownRepairBlock(event.block)) return;
  if (getJob(event.player) !== "smith" || getJobLevel(event.player, "smith") < 20) {
    event.cancel = true;
    notify(event.player, "§c수리점은 대장장이 Lv.20에 해금됩니다.");
  }
});

system.afterEvents.scriptEventReceive.subscribe((event) => {
  const player = event.sourceEntity;
  if (player && player.typeId === "minecraft:player") {
    if (event.id === "town:return") teleportToTown(player);
    if (event.id === "town:balance") showTownBalance(player);
  }
});
