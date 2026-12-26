function generateVolcanoAutoDoor(dimension) {
  const door = VOLCANO_AUTO_DOOR;

  // 좌우 문틀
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

  console.warn("[VolcanoDoor] 좌우 슬라이딩 자동문 생성 완료");
}

// ========================================
// 대장장이 Lv.25 전용 자동문 활성화
// ========================================

world.afterEvents.playerInteractWithBlock.subscribe((event) => {
  const { player, block } = event;

  // 자석석 제어실의 자석석인지 확인
  if (
    block.location.x !== 713 ||
    block.location.y !== 218 ||
    block.location.z !== 700
  ) {
    return;
  }

  // 이미 활성화된 경우
  if (VOLCANO_AUTO_DOOR.activated) {
    return;
  }

  // 대장장이 직업 확인
  if (getJob(player) !== "smith") {
    player.sendMessage("§c대장장이만 자석석을 활성화할 수 있습니다.");
    return;
  }

  // 대장장이 레벨 확인
  if (getJobLevel(player, "smith") < 25) {
    player.sendMessage("§c대장장이 Lv.25 이상부터 활성화할 수 있습니다.");
    return;
  }

  // 자동문 활성화
  VOLCANO_AUTO_DOOR.activated = true;

  player.sendMessage("§6[화산 신전] §a자석석이 활성화되었습니다.");
  player.sendMessage("§7자동문 출입 시스템이 작동합니다.");

  console.warn("[VolcanoDoor] 대장장이 Lv.25 이상 플레이어가 활성화함");
});

// ========================================
// 화산 자동문 접근 및 통과 감지
// ========================================

let volcanoDoorControllerStarted = false;

function startVolcanoAutoDoorController(dimension) {
  if (volcanoDoorControllerStarted) return;
  volcanoDoorControllerStarted = true;

  const door = VOLCANO_AUTO_DOOR;
  const passingPlayers = new Map();

  system.runInterval(() => {
    // 활성화되지 않았다면 문은 닫힌 상태 유지
    if (!door.activated) {
      passingPlayers.clear();

      if (door.open) {
        setVolcanoDoorState(dimension, false);
      }
      return;
    }

    const players = world.getAllPlayers().filter(
      player => player.dimension.id === dimension.id
    );

    const presentIds = new Set(players.map(player => player.id));

    // 접속 종료한 플레이어 기록 제거
    for (const id of passingPlayers.keys()) {
      if (!presentIds.has(id)) {
        passingPlayers.delete(id);
      }
    }

    for (const player of players) {
     const x = player.location.x;
        const y = player.location.y;
        const z = player.location.z;

        // 문 통로의 3차원 접근 범위 확인
        if (
          Math.abs(z - door.z) > 3.5 ||
          Math.abs(y - (door.y + door.height / 2)) > 1.5
        ) {
          continue;
        }

        const distanceX = x - door.x;

      // 문에 접근하면 통과 방향 기록
      if (
        !passingPlayers.has(player.id) &&
        Math.abs(distanceX) <= 3
      ) {
        passingPlayers.set(
          player.id,
          distanceX >= 0 ? 1 : -1
        );

        if (!door.open) {
          setVolcanoDoorState(dimension, true);
        }
      }

      // 반대편으로 통과했는지 확인
      const direction = passingPlayers.get(player.id);

      if (direction === 1 && distanceX <= -2.5) {
        passingPlayers.delete(player.id);
      }

      if (direction === -1 && distanceX >= 2.5) {
        passingPlayers.delete(player.id);
      }
    }

    // 모든 플레이어가 통과하면 문 닫기
    if (passingPlayers.size === 0 && door.open) {
      setVolcanoDoorState(dimension, false);
    }

  }, 1);

  console.warn("[VolcanoDoor] 자동문 감지 시스템 시작");
}

function setVolcanoDoorState(dimension, open) {
  const door = VOLCANO_AUTO_DOOR;

  for (let y = 0; y < door.height; y++) {
    // 기존 문짝 위치 비우기
    for (let z = 699; z <= 702; z++) {
      dimension.getBlock({
        x: door.x,
        y: door.y + y,
        z
      })?.setType("minecraft:air");
    }

    if (open) {
      // 왼쪽 문짝은 왼쪽으로, 오른쪽 문짝은 오른쪽으로 이동
      dimension.getBlock({
        x: door.x,
        y: door.y + y,
        z: 697
      })?.setType(door.closedBlock);

      dimension.getBlock({
        x: door.x,
        y: door.y + y,
        z: 698
      })?.setType(door.closedBlock);

      dimension.getBlock({
        x: door.x,
        y: door.y + y,
        z: 703
      })?.setType(door.closedBlock);

      dimension.getBlock({
        x: door.x,
        y: door.y + y,
        z: 704
      })?.setType(door.closedBlock);
    } else {
      // 닫힐 때 중앙으로 복귀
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
}

// ========================================
// 화산 내부 고대 신전 던전
// ========================================

