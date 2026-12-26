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

