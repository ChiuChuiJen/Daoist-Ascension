import { RealmLevel, PlayerState } from './types';

export const REALM_NAMES: Record<RealmLevel, string> = {
  [RealmLevel.Mortal]: "凡人 (Mortal)",
  [RealmLevel.QiCondensation]: "練氣 (Qi Condensation)",
  [RealmLevel.Foundation]: "築基 (Foundation)",
  [RealmLevel.GoldenCore]: "金丹 (Golden Core)",
  [RealmLevel.NascentSoul]: "元嬰 (Nascent Soul)",
  [RealmLevel.SpiritSevering]: "化神 (Spirit Severing)",
  [RealmLevel.VoidRefining]: "煉虛 (Void Refining)",
  [RealmLevel.Fusion]: "合體 (Fusion)",
  [RealmLevel.Mahayana]: "大乘 (Mahayana)",
  [RealmLevel.Tribulation]: "渡劫 (Tribulation)",
  [RealmLevel.Immortal]: "真仙 (Immortal)",
};

export const BASE_QI_REQ = 100;
export const QI_MULTIPLIER = 2.5;

export const INITIAL_PLAYER_STATE: PlayerState = {
  name: "Daoist Novice",
  realm: RealmLevel.Mortal,
  qi: 0,
  maxQi: 100,
  spiritStones: 0,
  stats: {
    hp: 100,
    maxHp: 100,
    attack: 10,
    defense: 5,
    speed: 10
  },
  inventory: []
};

// Calculate required Qi for next level
export const getQiRequirement = (realm: RealmLevel): number => {
  if (realm === RealmLevel.Immortal) return Infinity;
  return Math.floor(BASE_QI_REQ * Math.pow(QI_MULTIPLIER, realm));
};

export const getBaseStatsForRealm = (realm: RealmLevel) => {
  const mult = Math.max(1, realm * 2);
  return {
    hp: 100 * mult,
    maxHp: 100 * mult,
    attack: 10 * mult,
    defense: 5 * mult,
    speed: 10 + realm * 2
  };
};
