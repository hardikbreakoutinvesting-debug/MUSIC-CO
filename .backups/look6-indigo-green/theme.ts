/** Store name, as shown in text. The logo sets it in capitals. */
export const BRAND = 'Chirag Music Co.';

/** Colours of the 3D stage: lights, fog, walls and floor. */
export type StageLights = {
  background: string;
  fog: string;
  ambient: string;
  key: string;
  beam: string;
  rim: string;
  rim2: string;
  wallLight: string;
  wall: string;
  floor: string;
  floorLow: string;
  beamCone: string;
  haze: string;
  envBackground: string;
  env: [string, string, string, string];
  dust: [number, number, number];
};

/** Indigo night stage: cool white key light, violet wall glow, one green rim (the store's accent). */
export const STAGE: StageLights = {
  background: '#0f0f23',
  fog: '#15143a',
  ambient: '#3d3c85',
  key: '#eef0ff',
  beam: '#c7c9ff',
  rim: '#818cf8',
  rim2: '#22c55e',
  wallLight: '#5b50f0',
  wall: '#1c1b40',
  floor: '#0b0b1c',
  floorLow: '#131331',
  beamCone: '#a5b4fc',
  haze: '#3730a3',
  envBackground: '#05050d',
  env: ['#f4f5ff', '#dfe3ff', '#818cf8', '#4338ca'],
  dust: [0.78, 0.8, 1],
};
