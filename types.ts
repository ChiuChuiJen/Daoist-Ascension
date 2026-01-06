export enum RealmLevel {
  Mortal = 0,
  QiCondensation = 1, // 練氣
  Foundation = 2,     // 築基
  GoldenCore = 3,     // 金丹
  NascentSoul = 4,    // 元嬰
  SpiritSevering = 5, // 化神
  VoidRefining = 6,   // 煉虛
  Fusion = 7,         // 合體
  Mahayana = 8,       // 大乘
  Tribulation = 9,    // 渡劫
  Immortal = 10       // 真仙
}

export interface PlayerStats {
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
}

export interface PlayerState {
  name: string;
  realm: RealmLevel;
  qi: number;
  maxQi: number;
  spiritStones: number;
  stats: PlayerStats;
  inventory: string[];
}

export interface LogEntry {
  id: string;
  type: 'info' | 'combat' | 'gain' | 'danger' | 'story';
  message: string;
  timestamp: number;
}

export interface EncounterResult {
  description: string;
  reward?: {
    stones: number;
    items?: string[];
  };
  damageTaken: number;
  enemyName: string;
}
