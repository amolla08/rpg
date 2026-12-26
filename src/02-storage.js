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
