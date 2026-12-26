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
