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
