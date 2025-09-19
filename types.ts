
export interface Car {
  id: number;
  color: string;
  position: { x: number; y: number };
  rotation: number;
  initialPosition: { x: number; y: number };
  size: { width: number; height: number };
  direction: 'N' | 'S' | 'E' | 'W';
}

export enum TrafficPhase {
  ALL_RED = 'ALL_RED',
  NS_GREEN = 'NS_GREEN',
  NS_YELLOW = 'NS_YELLOW',
  EW_GREEN = 'EW_GREEN',
  EW_YELLOW = 'EW_YELLOW',
}

export interface PhaseConfig {
  phase: TrafficPhase;
  duration: number;
}
