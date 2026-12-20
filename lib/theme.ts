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

/** Warm tungsten light on a near-black stage, with an ember glow on the back wall. */
export const STAGE: StageLights = {
  background: '#0f0d0b',
  fog: '#1a120d',
  ambient: '#4a3526',
  key: '#fff1e0',
  beam: '#ffd9b0',
  rim: '#ff6a2b',
  rim2: '#ffe2c6',
  wallLight: '#e8531f',
  wall: '#211a15',
  floor: '#100c0a',
  floorLow: '#17110d',
  beamCone: '#ffc998',
  haze: '#5e2e17',
  envBackground: '#050403',
  env: ['#fff4e6', '#ffe9d2', '#ffb98a', '#e8531f'],
  dust: [1, 0.86, 0.72],
};
