// ==========================================
// 플레이어 1:1 아이템 거래
// 아이템은 양측 최종 확인 전까지 인벤토리에 보관한다.
// ==========================================
const PLAYER_TRADES = new Map();
const PLAYER_TRADE_REQUESTS = new Map();
const PLAYER_TRADE_SLOTS = 4;

function getPlayerInventory(player) {
  return player.getComponent("minecraft:inventory")?.container;
}
function findTradePlayer(id) {
  return world.getAllPlayers().find((p) => p.id === id) || null;
}
function formatTradeItemName(typeId, nameTag) {
  if (nameTag) return nameTag;
  return typeId.replace("minecraft:", "").replaceAll("_", " ");
}
function getTradeSessionFor(player) {
  for (const session of PLAYER_TRADES.values()) {
    if (session.aId === player.id || session.bId === player.id) return session;
  }
  return null;
}
function getTradeOtherId(session, playerId) {
  return session.aId === playerId ? session.bId : session.aId;
}
function tradeOfferText(offers) {
  if (!offers.length) return "§8(등록한 아이템 없음)";
  return offers.map((offer) => "§f" + formatTradeItemName(offer.stack.typeId, offer.stack.nameTag) + " x" + offer.amount).join("\n");
}
function resetTradeConfirmations(session) {
  session.readyA = false;
  session.readyB = false;
  session.confirmA = false;
  session.confirmB = false;
}
function refreshTradePlayers(session) {
  const a = findTradePlayer(session.aId);
  const b = findTradePlayer(session.bId);
  if (a) showPlayerTradeSession(a, session.id);
  if (b) showPlayerTradeSession(b, session.id);
}
function cancelPlayerTrade(session, reason) {
  if (!session || !PLAYER_TRADES.has(session.id)) return;
  PLAYER_TRADES.delete(session.id);
  const a = findTradePlayer(session.aId);
  const b = findTradePlayer(session.bId);
  if (a) a.sendMessage("§c[거래 취소] " + reason);
  if (b) b.sendMessage("§c[거래 취소] " + reason);
}
function showStorageMenu(player) {
  const current = getTradeSessionFor(player);
  if (current) {
    showPlayerTradeSession(player, current.id);
    return;
  }
  const players = world.getAllPlayers().filter((p) => p.id !== player.id && !getTradeSessionFor(p));
  if (!players.length) {
    player.sendMessage("§e[플레이어 거래] 지금 거래를 신청할 수 있는 접속 중인 플레이어가 없습니다.");
    return;
  }
  const form = new ActionFormData().title("§6플레이어 거래")
    .body("거래할 플레이어를 선택하세요. 상대방이 요청을 수락해야 거래창이 열립니다.");
  for (const target of players) form.button("§f" + target.name + "\n§7거래 요청 보내기");
  form.button("§7닫기");
  form.show(player).then((result) => {
    if (result.canceled || result.selection >= players.length) return;
    const target = findTradePlayer(players[result.selection].id);
    if (!target || target.id === player.id || getTradeSessionFor(target)) {
      player.sendMessage("§c상대 플레이어가 더 이상 거래할 수 없습니다.");
      return;
    }
    const pending = PLAYER_TRADE_REQUESTS.get(target.id);
    if (pending && pending.fromId === player.id) {
      player.sendMessage("§e이미 거래 요청을 보냈습니다.");
      return;
    }
    PLAYER_TRADE_REQUESTS.set(target.id, { fromId: player.id, createdAt: Date.now() });
    player.sendMessage("§a" + target.name + "님에게 거래 요청을 보냈습니다.");
    target.sendMessage("§e[거래 요청] §f" + player.name + "님이 1:1 거래를 요청했습니다.");
    showPlayerTradeRequest(target);
  });
}
function showPlayerTradeRequest(player) {
  const request = PLAYER_TRADE_REQUESTS.get(player.id);
  if (!request) return;
  const sender = findTradePlayer(request.fromId);
  if (!sender) {
    PLAYER_TRADE_REQUESTS.delete(player.id);
    return;
  }
  const form = new ActionFormData().title("§6거래 요청")
    .body("§f" + sender.name + "님이 아이템 거래를 요청했습니다.")
    .button("§a수락")
    .button("§c거절");
  form.show(player).then((result) => {
    if (result.canceled) {
      const pending = PLAYER_TRADE_REQUESTS.get(player.id);
      if (pending && pending.fromId === request.fromId) PLAYER_TRADE_REQUESTS.delete(player.id);
      const currentSender = findTradePlayer(request.fromId);
      if (currentSender) currentSender.sendMessage("§7[거래 요청] " + player.name + "님이 응답하지 않아 요청이 종료되었습니다.");
      return;
    }
    const latest = PLAYER_TRADE_REQUESTS.get(player.id);
    if (!latest || latest.fromId !== request.fromId) return;
    PLAYER_TRADE_REQUESTS.delete(player.id);
    if (result.selection !== 0) {
      sender.sendMessage("§c" + player.name + "님이 거래 요청을 거절했습니다.");
      return;
    }
    if (!findTradePlayer(sender.id) || getTradeSessionFor(sender) || getTradeSessionFor(player)) {
      player.sendMessage("§c거래를 시작할 수 없습니다.");
      return;
    }
    const id = "trade_" + sender.id + "_" + player.id + "_" + Date.now();
    const session = {
      id, aId: sender.id, bId: player.id,
      aName: sender.name, bName: player.name,
      offersA: [], offersB: [],
      readyA: false, readyB: false, confirmA: false, confirmB: false
    };
    PLAYER_TRADES.set(id, session);
    sender.sendMessage("§a" + player.name + "님이 거래 요청을 수락했습니다.");
    refreshTradePlayers(session);
  });
}
function getTradeOffers(session, playerId) {
  return session.aId === playerId ? session.offersA : session.offersB;
}
function isTradeReady(session, playerId) {
  return session.aId === playerId ? session.readyA : session.readyB;
}
function setTradeReady(session, playerId, value) {
  if (session.aId === playerId) session.readyA = value;
  else session.readyB = value;
}
function isTradeConfirmed(session, playerId) {
  return session.aId === playerId ? session.confirmA : session.confirmB;
}
function setTradeConfirmed(session, playerId, value) {
  if (session.aId === playerId) session.confirmA = value;
  else session.confirmB = value;
}
function showPlayerTradeSession(player, sessionId) {
  const session = PLAYER_TRADES.get(sessionId);
  if (!session) return;
  const otherId = getTradeOtherId(session, player.id);
  const other = findTradePlayer(otherId);
  if (!other) {
    cancelPlayerTrade(session, "상대 플레이어의 접속이 종료되었습니다.");
    return;
  }
  const ownOffers = getTradeOffers(session, player.id);
  const otherOffers = getTradeOffers(session, otherId);
  const bothReady = session.readyA && session.readyB;
  const body =
    "§f나의 제안\n" + tradeOfferText(ownOffers) +
    "\n\n§b" + other.name + "님의 제안\n" + tradeOfferText(otherOffers) +
    "\n\n§f준비 상태: " + (session.readyA ? "§aA 준비 완료" : "§7A 대기") +
    " §f/ " + (session.readyB ? "§aB 준비 완료" : "§7B 대기") +
    (bothReady ? "\n§e양측 준비 완료! 최종 거래 확인을 진행하세요." : "\n§7제안이 바뀌면 준비 상태가 초기화됩니다.");
  const form = new ActionFormData().title("§6§l1:1 아이템 거래").body(body);
  form.button("§a아이템 제안 추가");
  if (ownOffers.length) form.button("§e내 제안에서 아이템 빼기");
  form.button(isTradeReady(session, player.id) ? "§c준비 취소" : "§b준비 완료");
  if (bothReady) form.button(isTradeConfirmed(session, player.id) ? "§a최종 확인 완료" : "§6최종 거래 확정");
  form.button("§c거래 취소");
  const removeIndex = ownOffers.length ? 1 : -1;
  const readyIndex = ownOffers.length ? 2 : 1;
  const confirmIndex = bothReady ? readyIndex + 1 : -1;
  const cancelIndex = bothReady ? readyIndex + 2 : readyIndex + 1;
  form.show(player).then((result) => {
    if (result.canceled) return;
    const latest = PLAYER_TRADES.get(sessionId);
    if (!latest) return;
    if (result.selection === 0) {
      showPlayerTradeAddMenu(player, sessionId);
    } else if (removeIndex >= 0 && result.selection === removeIndex) {
      showPlayerTradeRemoveMenu(player, sessionId);
    } else if (result.selection === readyIndex) {
      setTradeReady(latest, player.id, !isTradeReady(latest, player.id));
      if (!latest.readyA || !latest.readyB) {
        latest.confirmA = false;
        latest.confirmB = false;
      }
      refreshTradePlayers(latest);
    } else if (confirmIndex >= 0 && result.selection === confirmIndex) {
      if (!latest.readyA || !latest.readyB) return;
      setTradeConfirmed(latest, player.id, true);
      if (latest.confirmA && latest.confirmB) completePlayerTrade(latest);
      else refreshTradePlayers(latest);
    } else if (result.selection === cancelIndex) {
      cancelPlayerTrade(latest, "한 플레이어가 거래를 취소했습니다.");
    }
  }).catch(() => {
    try { player.sendMessage("§e[거래] 거래 내용이 갱신되었습니다. 거래 메뉴를 다시 열어 확인하세요."); } catch {}
  });
}
function getTradeItemFingerprint(item) {
  const read = (fn, fallback) => { try { return fn(); } catch { return fallback; } };
  const durability = read(() => item.getComponent("minecraft:durability")?.damage, null);
  const enchantments = read(() => {
    const component = item.getComponent("minecraft:enchantable");
    return component ? component.getEnchantments().map((entry) => [
      entry.type?.id || entry.typeId || "",
      entry.level || 0
    ]).sort((a, b) => a[0].localeCompare(b[0])) : [];
  }, []);
  const dynamicProperties = read(() => item.getDynamicPropertyIds().sort().map((id) => [
    id, item.getDynamicProperty(id)
  ]), []);
  return JSON.stringify({
    typeId: item.typeId,
    nameTag: item.nameTag || "",
    lore: read(() => item.getLore(), []),
    durability,
    enchantments,
    dynamicProperties,
    tags: read(() => item.getTags().sort(), []),
    canDestroy: read(() => item.getCanDestroy().sort(), []),
    canPlaceOn: read(() => item.getCanPlaceOn().sort(), []),
    keepOnDeath: read(() => item.keepOnDeath, false),
    lockMode: read(() => item.lockMode, "")
  });
}
function tradeItemMatches(current, offer) {
  if (!current || current.typeId !== offer.stack.typeId || current.amount < offer.amount) return false;
  try {
    if (current.isStackableWith(offer.stack)) return true;
  } catch {}
  return getTradeItemFingerprint(current) === offer.fingerprint;
}
function showPlayerTradeAddMenu(player, sessionId) {
  const session = PLAYER_TRADES.get(sessionId);
  if (!session) return;
  const offers = getTradeOffers(session, player.id);
  if (offers.length >= PLAYER_TRADE_SLOTS) {
    player.sendMessage("§c한 플레이어는 최대 " + PLAYER_TRADE_SLOTS + "개 아이템 묶음까지 제안할 수 있습니다.");
    showPlayerTradeSession(player, sessionId);
    return;
  }
  const inventory = getPlayerInventory(player);
  if (!inventory) return;
  const slots = [];
  for (let i = 0; i < inventory.size; i++) {
    const item = inventory.getItem(i);
    if (!item || offers.some((o) => o.slot === i)) continue;
    slots.push({ slot: i, typeId: item.typeId, amount: item.amount, nameTag: item.nameTag || "" });
  }
  if (!slots.length) {
    player.sendMessage("§e거래에 추가할 수 있는 아이템이 없습니다.");
    showPlayerTradeSession(player, sessionId);
    return;
  }
  const form = new ActionFormData().title("§a제안할 아이템 선택").body("거래에 올릴 인벤토리 아이템을 선택하세요.");
  for (const entry of slots) form.button(formatTradeItemName(entry.typeId, entry.nameTag) + " x" + entry.amount);
  form.button("§7뒤로");
  form.show(player).then((result) => {
    if (result.canceled || result.selection >= slots.length) {
      showPlayerTradeSession(player, sessionId);
      return;
    }
    const entry = slots[result.selection];
    const current = inventory.getItem(entry.slot);
    if (!current || current.typeId !== entry.typeId || current.amount !== entry.amount) {
      player.sendMessage("§c인벤토리가 변경되었습니다. 다시 선택하세요.");
      showPlayerTradeAddMenu(player, sessionId);
      return;
    }
    const amountForm = new ActionFormData().title("§a제안 수량")
      .body(formatTradeItemName(current.typeId, current.nameTag) + "\n보유 수량: " + current.amount)
      .button("1개")
      .button("5개")
      .button("10개")
      .button("전체")
      .button("취소");
    amountForm.show(player).then((amountResult) => {
      if (amountResult.canceled || amountResult.selection === 4) {
        showPlayerTradeAddMenu(player, sessionId);
        return;
      }
      const latest = PLAYER_TRADES.get(sessionId);
      const fresh = inventory.getItem(entry.slot);
      if (!latest || !fresh || fresh.typeId !== entry.typeId || fresh.amount !== entry.amount) {
        player.sendMessage("§c인벤토리가 변경되었거나 거래가 종료되었습니다.");
        return;
      }
      const amount = amountResult.selection === 0 ? 1 :
        amountResult.selection === 1 ? Math.min(5, fresh.amount) :
        amountResult.selection === 2 ? Math.min(10, fresh.amount) : fresh.amount;
      const stack = fresh.clone();
      stack.amount = amount;
      getTradeOffers(latest, player.id).push({ slot: entry.slot, amount, stack, fingerprint: getTradeItemFingerprint(fresh) });
      resetTradeConfirmations(latest);
      refreshTradePlayers(latest);
    });
  });
}
function showPlayerTradeRemoveMenu(player, sessionId) {
  const session = PLAYER_TRADES.get(sessionId);
  if (!session) return;
  const offers = getTradeOffers(session, player.id);
  const form = new ActionFormData().title("§e제안 아이템 제거").body("거래 제안에서 제거할 아이템을 선택하세요.");
  for (const offer of offers) form.button(formatTradeItemName(offer.stack.typeId, offer.stack.nameTag) + " x" + offer.amount);
  form.button("§7뒤로");
  form.show(player).then((result) => {
    if (result.canceled || result.selection >= offers.length) {
      showPlayerTradeSession(player, sessionId);
      return;
    }
    const latest = PLAYER_TRADES.get(sessionId);
    if (!latest) return;
    getTradeOffers(latest, player.id).splice(result.selection, 1);
    resetTradeConfirmations(latest);
    refreshTradePlayers(latest);
  });
}
function snapshotTradeInventory(container) {
  const snapshot = [];
  for (let i = 0; i < container.size; i++) {
    const item = container.getItem(i);
    snapshot.push(item ? item.clone() : undefined);
  }
  return snapshot;
}
function restoreTradeInventory(container, snapshot) {
  for (let i = 0; i < snapshot.length; i++) container.setItem(i, snapshot[i]);
}
function validateTradeOffers(player, offers) {
  const inventory = getPlayerInventory(player);
  if (!inventory) return false;
  for (const offer of offers) {
    const current = inventory.getItem(offer.slot);
    if (!tradeItemMatches(current, offer)) return false;
  }
  return true;
}
function removeTradeOffers(inventory, offers) {
  for (const offer of offers) {
    const current = inventory.getItem(offer.slot);
    if (!current || current.amount < offer.amount) return false;
    if (current.amount === offer.amount) inventory.setItem(offer.slot, undefined);
    else {
      current.amount -= offer.amount;
      inventory.setItem(offer.slot, current);
    }
  }
  return true;
}
function deliverTradeOffers(inventory, offers) {
  for (const offer of offers) {
    const stack = offer.stack.clone();
    stack.amount = offer.amount;
    if (inventory.addItem(stack)) return false;
  }
  return true;
}
function completePlayerTrade(session) {
  if (!session || !session.readyA || !session.readyB || !session.confirmA || !session.confirmB) return;
  const a = findTradePlayer(session.aId);
  const b = findTradePlayer(session.bId);
  if (!a || !b) {
    cancelPlayerTrade(session, "상대 플레이어의 접속이 종료되었습니다.");
    return;
  }
  const invA = getPlayerInventory(a);
  const invB = getPlayerInventory(b);
  if (!invA || !invB || !validateTradeOffers(a, session.offersA) || !validateTradeOffers(b, session.offersB)) {
    cancelPlayerTrade(session, "거래 제안 아이템이 인벤토리에서 변경되어 거래가 취소되었습니다. 아이템은 이동하지 않았습니다.");
    return;
  }
  const snapA = snapshotTradeInventory(invA);
  const snapB = snapshotTradeInventory(invB);
  try {
    if (!removeTradeOffers(invA, session.offersA) || !removeTradeOffers(invB, session.offersB) ||
        !deliverTradeOffers(invA, session.offersB) || !deliverTradeOffers(invB, session.offersA)) {
      throw new Error("inventory transaction failed");
    }
    PLAYER_TRADES.delete(session.id);
    a.sendMessage("§a[거래 완료] " + b.name + "님과 아이템 교환이 완료되었습니다.");
    b.sendMessage("§a[거래 완료] " + a.name + "님과 아이템 교환이 완료되었습니다.");
  } catch (error) {
    try { restoreTradeInventory(invA, snapA); } catch {}
    try { restoreTradeInventory(invB, snapB); } catch {}
    console.warn("[PlayerTrade] 거래 롤백: " + error);
    cancelPlayerTrade(session, "인벤토리 공간 또는 지급 오류로 거래가 취소되었습니다. 양측 아이템을 원래대로 복구했습니다.");
  }
}
world.afterEvents.playerLeave.subscribe((event) => {
  const id = event.playerId;
  PLAYER_TRADE_REQUESTS.delete(id);
  for (const [targetId, request] of PLAYER_TRADE_REQUESTS) {
    if (request.fromId === id) {
      PLAYER_TRADE_REQUESTS.delete(targetId);
      const target = findTradePlayer(targetId);
      if (target) target.sendMessage("§c[거래 요청 취소] 상대 플레이어가 접속을 종료했습니다.");
    }
  }
  const session = getTradeSessionFor({ id });
  if (session) cancelPlayerTrade(session, "플레이어가 접속을 종료했습니다.");
});


