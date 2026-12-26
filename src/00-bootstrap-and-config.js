import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
world.afterEvents.worldLoad.subscribe(() => {
  world.gameRules.keepInventory = true;
});

const JOB_TAGS = ["miner", "farmer", "smith", "explorer"];
const CHEST_UI_PREFIX = "§c§h§e§s§t§r";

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
  },
  public_warehouse: {
    key: "storage_public_warehouse_v1",
    title: "§e§l전체 공용창고",
    members: ["miner", "farmer", "smith", "explorer"],
    desc: "모든 직업이 자유롭게 물품을 보관하고 인출하는 공동 창고입니다."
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

