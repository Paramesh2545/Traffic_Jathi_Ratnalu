import { Car, PhaseConfig, TrafficPhase } from './types';

export const SIMULATION_WIDTH = 900;
export const SIMULATION_HEIGHT = 700;
export const ROAD_WIDTH = 120;

export const CAR_COLORS = [
  'bg-red-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-yellow-400',
  'bg-purple-500',
  'bg-pink-500',
  'bg-indigo-500',
  'bg-orange-400',
];

export const INITIAL_CARS: Car[] = [
  {
    id: 1,
    color: 'bg-orange-400',
    position: { x: SIMULATION_WIDTH - 200, y: SIMULATION_HEIGHT / 2 - ROAD_WIDTH / 4 },
    initialPosition: { x: SIMULATION_WIDTH + 100, y: SIMULATION_HEIGHT / 2 - ROAD_WIDTH / 4 },
    rotation: 180,
    size: { width: 90, height: 50 },
    direction: 'W',
  },
  {
    id: 2,
    color: 'bg-red-500',
    position: { x: SIMULATION_WIDTH / 2 - ROAD_WIDTH / 4, y: 200 },
    initialPosition: { x: SIMULATION_WIDTH / 2 - ROAD_WIDTH / 4, y: -100 },
    rotation: 90,
    size: { width: 90, height: 50 },
    direction: 'S',
  },
  {
    id: 3,
    color: 'bg-blue-500',
    position: { x: SIMULATION_WIDTH / 2 + ROAD_WIDTH / 4, y: SIMULATION_HEIGHT - 280 },
    initialPosition: { x: SIMULATION_WIDTH / 2 + ROAD_WIDTH / 4, y: SIMULATION_HEIGHT + 100 },
    rotation: -90,
    size: { width: 90, height: 50 },
    direction: 'N',
  },
  {
    id: 4,
    color: 'bg-green-500',
    position: { x: SIMULATION_WIDTH / 2 + ROAD_WIDTH / 4, y: SIMULATION_HEIGHT - 180 },
    initialPosition: { x: SIMULATION_WIDTH / 2 + ROAD_WIDTH / 4, y: SIMULATION_HEIGHT + 200 },
    rotation: -90,
    size: { width: 90, height: 50 },
    direction: 'N',
  },
];


export const PHASE_SEQUENCE: PhaseConfig[] = [
  { phase: TrafficPhase.ALL_RED, duration: 2000 },
  { phase: TrafficPhase.NS_GREEN, duration: 7000 },
  { phase: TrafficPhase.NS_YELLOW, duration: 3000 },
  { phase: TrafficPhase.ALL_RED, duration: 2000 },
  { phase: TrafficPhase.EW_GREEN, duration: 7000 },
  { phase: TrafficPhase.EW_YELLOW, duration: 3000 },
];
