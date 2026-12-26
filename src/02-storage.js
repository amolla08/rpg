// 직업 간 양방향 연계 공용 창고 시스템 (총 6개 + Chest UI 지원)
// ==========================================
function formatItemName(typeId, nameTag) {
  if (nameTag) return nameTag;
  const clean = typeId.replace("minecraft:", "").replaceAll("_", " ");
  return clean.replace(/\b\w/g, (c) => c.toUpperCase());
}

const STORAGE_PAGE_SIZE = 12;

function getAccessibleChannels(job) {
  if (!job) return [];
  return Object.keys(STORAGE_CHANNELS).filter((key) =>
    STORAGE_CHANNELS[key].members.includes(job)
  );
}

function canAccessChannel(job, channelKey) {
  const ch = STORAGE_CHANNELS[channelKey];
  return Boolean(ch && job && ch.members.includes(job));
}

function loadStorage(channelKey) {
  const ch = STORAGE_CHANNELS[channelKey];
  if (!ch) return [];
  try {
    const raw = world.getDynamicProperty(ch.key);
    if (typeof raw === "string") return JSON.parse(raw);
  } catch {}
  return [];
}

function saveStorage(channelKey, items) {
  const ch = STORAGE_CHANNELS[channelKey];
  if (!ch) return;
  try {
    world.setDynamicProperty(ch.key, JSON.stringify(items));
  } catch {}
}

// 실제 상자형 창고: 베타 VirtualContainer를 사용한다.
// 채널마다 하나의 가상 컨테이너를 공유해 여러 플레이어가 같은 창고를 함께 본다.
const VIRTUAL_STORAGE_SIZE = 54;
const VIRTUAL_STORAGE_CONTAINERS = new Map();
const VIRTUAL_STORAGE_CHANNELS = new Map();
const VIRTUAL_STORAGE_OVERFLOW = new Map();

function getVirtualStackLimit(typeId) {
  try {
    return Math.max(1, new ItemStack(typeId, 1).maxAmount || 64);
  } catch {
    return 64;
  }
}

function mergeStorageEntries(primaryItems, overflowItems = []) {
  const merged = new Map();
  for (const item of [...primaryItems, ...overflowItems]) {
    if (!item || typeof item.typeId !== "string") continue;
    const amount = Math.max(0, Math.floor(Number(item.amount) || 0));
    if (amount <= 0) continue;
    const nameTag = item.nameTag || "";
    const key = `${item.typeId}|${nameTag}`;
    const existing = merged.get(key);
    if (existing) existing.amount += amount;
    else merged.set(key, { typeId: item.typeId, amount, nameTag });
  }
  return [...merged.values()];
}

function readVirtualContainerItems(container) {
  const items = [];
  for (let slot = 0; slot < container.size; slot++) {
    const item = container.getItem(slot);
    if (!item) continue;
    items.push({
      typeId: item.typeId,
      amount: item.amount,
      nameTag: item.nameTag || ""
    });
  }
  return items;
}

function persistVirtualStorage(channelKey, container) {
  try {
    const overflow = VIRTUAL_STORAGE_OVERFLOW.get(channelKey) || [];
    saveStorage(channelKey, mergeStorageEntries(readVirtualContainerItems(container), overflow));
  } catch (error) {
    console.warn(`[직업 창고] 저장 실패(${channelKey}): ${error}`);
  }
}

function createVirtualStorage(channelKey) {
  const ch = STORAGE_CHANNELS[channelKey];
  if (!world.virtualContainerManager?.create) {
    throw new Error("이 Minecraft 버전에서는 VirtualContainer API를 지원하지 않습니다.");
  }
  const container = world.virtualContainerManager.create({
    size: VIRTUAL_STORAGE_SIZE,
    title: ch.title
  });
  const storedItems = loadStorage(channelKey);
  const overflow = [];
  let slot = 0;

  for (const entry of storedItems) {
    let remaining = Math.max(0, Math.floor(Number(entry.amount) || 0));
    if (!remaining || typeof entry.typeId !== "string") continue;
    const stackLimit = getVirtualStackLimit(entry.typeId);

    while (remaining > 0 && slot < VIRTUAL_STORAGE_SIZE) {
      const amount = Math.min(stackLimit, remaining);
      try {
        const stack = new ItemStack(entry.typeId, amount);
        if (entry.nameTag) stack.nameTag = entry.nameTag;
        container.setItem(slot++, stack);
        remaining -= amount;
      } catch {
        // 유효하지 않은 아이템 데이터는 삭제하지 않고 초과 보관 목록에 남긴다.
        break;
      }
    }
    if (remaining > 0) {
      overflow.push({ typeId: entry.typeId, amount: remaining, nameTag: entry.nameTag || "" });
    }
  }

  VIRTUAL_STORAGE_OVERFLOW.set(channelKey, overflow);
  VIRTUAL_STORAGE_CONTAINERS.set(channelKey, container);
  VIRTUAL_STORAGE_CHANNELS.set(container, channelKey);
  return container;
}

function openVirtualStorage(player, channelKey) {
  const job = getJob(player);
  if (!canAccessChannel(job, channelKey)) {
    notify(player, "§c이 창고에 접근할 권한이 없습니다.");
    return;
  }

  try {
    let container = VIRTUAL_STORAGE_CONTAINERS.get(channelKey);
    if (!container || !container.isValid) {
      container = createVirtualStorage(channelKey);
    }
    container.open(player);
  } catch (error) {
    notify(player, "§c상자형 창고를 열지 못했습니다. 잠시 후 다시 시도하세요.");
    console.warn(`[직업 창고] 열기 실패(${channelKey}): ${error}`);
  }
}

// VirtualContainer 이벤트는 일부 베타 API 환경에서만 제공된다.
if (world.afterEvents.virtualContainerItemChange?.subscribe) {
  world.afterEvents.virtualContainerItemChange.subscribe((event) => {
    const channelKey = VIRTUAL_STORAGE_CHANNELS.get(event.container);
    if (!channelKey) return;
    // 플레이어가 상자 UI에서 아이템을 옮길 때마다 월드 저장 데이터에 즉시 반영한다.
    persistVirtualStorage(channelKey, event.container);
  });
}

if (world.afterEvents.virtualContainerClose?.subscribe) {
  world.afterEvents.virtualContainerClose.subscribe((event) => {
    const channelKey = VIRTUAL_STORAGE_CHANNELS.get(event.container);
    if (!channelKey) return;
    persistVirtualStorage(channelKey, event.container);

    // 다른 플레이어가 보고 있지 않을 때만 메모리 컨테이너를 정리한다.
    system.runTimeout(() => {
      try {
        if (event.container.getViewers().length === 0) {
          VIRTUAL_STORAGE_CONTAINERS.delete(channelKey);
          VIRTUAL_STORAGE_CHANNELS.delete(event.container);
          VIRTUAL_STORAGE_OVERFLOW.delete(channelKey);
        }
      } catch {
        VIRTUAL_STORAGE_CONTAINERS.delete(channelKey);
        VIRTUAL_STORAGE_CHANNELS.delete(event.container);
        VIRTUAL_STORAGE_OVERFLOW.delete(channelKey);
      }
    }, 1);
  });
}

function showStorageMenu(player) {
  const job = getJob(player);
  const channels = getAccessibleChannels(job).sort((a, b) => a === "public_warehouse" ? -1 : b === "public_warehouse" ? 1 : 0);

  if (channels.length === 0) {
    notify(player, "§c직업을 먼저 선택해야 직업별 거래소와 공용창고를 이용할 수 있습니다.");
    showJobSelectMenu(player);
    return;
  }

  const form = new ActionFormData()
    .title("§6§l직업별 거래소 / 공용창고")
    .body("직업 간 물품 교환소 또는 전체 공용창고를 선택하세요.");

  for (const key of channels) {
    const ch = STORAGE_CHANNELS[key];
    const count = loadStorage(key).length;
    form.button(`${ch.title} §e(${count}종)\n§7${ch.desc}`);
  }
  form.button("§7뒤로 가기");

  form.show(player).then((res) => {
    if (res.canceled) return;
    if (res.selection >= channels.length) {
      showJobSelectMenu(player);
      return;
    }
    openVirtualStorage(player, channels[res.selection]);
  });
}

function showChannelMenu(player, channelKey) {
  const job = getJob(player);
  if (!canAccessChannel(job, channelKey)) {
    notify(player, "§c이 창고에 접근할 권한이 없습니다.");
    return;
  }

  const ch = STORAGE_CHANNELS[channelKey];
  const storage = loadStorage(channelKey);

  const form = new ActionFormData()
    .title(ch.title)
    .body(`${ch.desc}\n현재 보관 중인 아이템 종류: §e${storage.length}개`);

  form.button("§a[보관하기] 내 인벤토리 아이템 넣기");
  form.button(`§b[꺼내기] 창고 보기 (${storage.length}종)`);
  form.button("§7뒤로 가기");

  form.show(player).then((res) => {
    if (res.canceled) return;
    if (res.selection === 0) showDepositMenu(player, channelKey);
    else if (res.selection === 1) showWithdrawMenu(player, channelKey);
    else showStorageMenu(player);
  });
}

function showDepositMenu(player, channelKey, page = 0) {
  const job = getJob(player);
  if (!canAccessChannel(job, channelKey)) {
    notify(player, "§c이 창고에 아이템을 보관할 권한이 없습니다.");
    return;
  }
  const inv = player.getComponent("minecraft:inventory")?.container;
  if (!inv) return;

  const slots = [];
  const ch = STORAGE_CHANNELS[channelKey];
  for (let i = 0; i < inv.size; i++) {
    const item = inv.getItem(i);
    if (!item || item.typeId === "minecraft:paper") continue;
    slots.push({ slot: i, typeId: item.typeId, amount: item.amount, nameTag: item.nameTag });
  }

  const pageCount = Math.max(1, Math.ceil(slots.length / STORAGE_PAGE_SIZE));
  const safePage = Math.max(0, Math.min(page, pageCount - 1));
  const visible = slots.slice(safePage * STORAGE_PAGE_SIZE, (safePage + 1) * STORAGE_PAGE_SIZE);
  const form = new ActionFormData()
    .title("§a보관하기")
    .body(`${ch.title}\n§7넣을 아이템을 선택하세요.\n§e${slots.length}개 슬롯 · ${safePage + 1}/${pageCount} 페이지`);

  for (const entry of visible) {
    form.button(`§f${formatItemName(entry.typeId, entry.nameTag)}\n§a수량: ${entry.amount}개`);
  }
  if (safePage > 0) form.button("§b← 이전 페이지");
  if (safePage < pageCount - 1) form.button("§b다음 페이지 →");
  form.button("§7창고 메뉴로");

  form.show(player).then((res) => {
    if (res.canceled) return;
    const selection = res.selection;
    let navIndex = visible.length;
    if (safePage > 0) {
      if (selection === navIndex) { showDepositMenu(player, channelKey, safePage - 1); return; }
      navIndex++;
    }
    if (safePage < pageCount - 1) {
      if (selection === navIndex) { showDepositMenu(player, channelKey, safePage + 1); return; }
      navIndex++;
    }
    if (selection === navIndex) { showChannelMenu(player, channelKey); return; }
    if (selection < 0 || selection >= visible.length) return;

    const chosen = visible[selection];
    const item = inv.getItem(chosen.slot);
    if (!item) { showDepositMenu(player, channelKey, safePage); return; }
    const amountForm = new ActionFormData()
      .title("§a보관 수량 선택")
      .body(`§f${formatItemName(item.typeId, item.nameTag)} §e(보유: ${item.amount}개)`)
      .button("§a1개 넣기")
      .button(`§a전체(${item.amount}개) 넣기`)
      .button("§7취소");

    amountForm.show(player).then((amtRes) => {
      if (amtRes.canceled || amtRes.selection === 2) {
        showDepositMenu(player, channelKey, safePage); return;
      }
      const currentItem = inv.getItem(chosen.slot);
      if (!currentItem || currentItem.typeId !== chosen.typeId) {
        showDepositMenu(player, channelKey, safePage); return;
      }
      const depositCount = amtRes.selection === 0 ? 1 : currentItem.amount;
      const storage = loadStorage(channelKey);
      const existing = storage.find((s) =>
        s.typeId === currentItem.typeId && (s.nameTag || "") === (currentItem.nameTag || "")
      );
      if (existing) existing.amount += depositCount;
      else storage.push({ typeId: currentItem.typeId, amount: depositCount, nameTag: currentItem.nameTag || "" });
      saveStorage(channelKey, storage);

      if (depositCount >= currentItem.amount) inv.setItem(chosen.slot, undefined);
      else { currentItem.amount -= depositCount; inv.setItem(chosen.slot, currentItem); }
      notify(player, `§a[보관 완료] ${formatItemName(chosen.typeId, chosen.nameTag)} x${depositCount}`);
      showDepositMenu(player, channelKey, safePage);
    });
  });
}

function showWithdrawMenu(player, channelKey, page = 0) {
  const job = getJob(player);
  if (!canAccessChannel(job, channelKey)) {
    notify(player, "§c이 창고에서 꺼낼 권한이 없습니다.");
    return;
  }
  const ch = STORAGE_CHANNELS[channelKey];
  const storage = loadStorage(channelKey);
  const pageCount = Math.max(1, Math.ceil(storage.length / STORAGE_PAGE_SIZE));
  const safePage = Math.max(0, Math.min(page, pageCount - 1));
  const visible = storage.slice(safePage * STORAGE_PAGE_SIZE, (safePage + 1) * STORAGE_PAGE_SIZE);
  const form = new ActionFormData()
    .title("§b창고에서 꺼내기")
    .body(`${ch.title}\n§7꺼낼 아이템을 선택하세요.\n§e총 ${storage.length}종 · ${safePage + 1}/${pageCount} 페이지`);

  for (const entry of visible) {
    form.button(`§f${formatItemName(entry.typeId, entry.nameTag)}\n§b보관 수량: ${entry.amount}개`);
  }
  if (safePage > 0) form.button("§b← 이전 페이지");
  if (safePage < pageCount - 1) form.button("§b다음 페이지 →");
  form.button("§7창고 메뉴로");

  form.show(player).then((res) => {
    if (res.canceled) return;
    const selection = res.selection;
    let navIndex = visible.length;
    if (safePage > 0) {
      if (selection === navIndex) { showWithdrawMenu(player, channelKey, safePage - 1); return; }
      navIndex++;
    }
    if (safePage < pageCount - 1) {
      if (selection === navIndex) { showWithdrawMenu(player, channelKey, safePage + 1); return; }
      navIndex++;
    }
    if (selection === navIndex) { showChannelMenu(player, channelKey); return; }
    if (selection < 0 || selection >= visible.length) return;

    const entry = visible[selection];
    const maxTake = Math.min(entry.amount, 64);
    const amountForm = new ActionFormData()
      .title("§b꺼낼 수량 선택")
      .body(`§f${formatItemName(entry.typeId, entry.nameTag)} §e(남은 수량: ${entry.amount}개)`)
      .button("§b1개 꺼내기")
      .button(`§b최대(${maxTake}개) 꺼내기`)
      .button("§7취소");

    amountForm.show(player).then((amtRes) => {
      if (amtRes.canceled || amtRes.selection === 2) {
        showWithdrawMenu(player, channelKey, safePage); return;
      }
      const freshStorage = loadStorage(channelKey);
      const targetIndex = freshStorage.findIndex((s) =>
        s.typeId === entry.typeId && (s.nameTag || "") === (entry.nameTag || "")
      );
      if (targetIndex === -1 || freshStorage[targetIndex].amount <= 0) {
        notify(player, "§c다른 사람이 이미 꺼내갔습니다.");
        showWithdrawMenu(player, channelKey, safePage); return;
      }
      const target = freshStorage[targetIndex];
      const takeCount = amtRes.selection === 0 ? 1 : Math.min(target.amount, 64);
      const inv = player.getComponent("minecraft:inventory")?.container;
      if (!inv) return;
      try {
        const stack = new ItemStack(target.typeId, takeCount);
        if (target.nameTag) stack.nameTag = target.nameTag;
        const leftover = inv.addItem(stack);
        const insertedCount = leftover ? takeCount - leftover.amount : takeCount;
        if (insertedCount <= 0) {
          notify(player, "§c인벤토리 공간이 부족합니다. 빈 슬롯을 만든 뒤 다시 시도하세요.");
          showWithdrawMenu(player, channelKey, safePage); return;
        }
        target.amount -= insertedCount;
        if (target.amount <= 0) freshStorage.splice(targetIndex, 1);
        saveStorage(channelKey, freshStorage);
        notify(player, `§b[출고 완료] ${formatItemName(target.typeId, target.nameTag)} x${insertedCount}`);
        if (leftover) notify(player, "§e인벤토리 공간이 부족해 들어갈 수 있는 수량만 꺼냈습니다.");
      } catch {
        notify(player, "§c아이템을 꺼내는 중 오류가 발생했습니다.");
      }
      showWithdrawMenu(player, channelKey, safePage);
    });
  });
}

function showJobDetailMenu(player, jobKey) {
  const info = JOB_INFO[jobKey];
  const owner = getJobOwner(jobKey, player);

  if (owner) {
    notify(player, `§c${info.name}은(는) 이미 ${owner.name}님이 선택했습니다!`);
    showJobSelectMenu(player);
    return;
  }

  const form = new ActionFormData()
    .title(`${info.color}${info.name}`)
    .body(info.detail)
    .button("§a이 직업 선택하기")
    .button("§7뒤로 가기");

  form.show(player).then((res) => {
    if (res.canceled) return;
    if (res.selection === 0) {
      if (!setJob(player, jobKey)) {
        showJobSelectMenu(player);
      }
    } else if (res.selection === 1) {
      showJobSelectMenu(player);
    }
  });
}

// ==========================================
