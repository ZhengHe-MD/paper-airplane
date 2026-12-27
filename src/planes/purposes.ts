import type { FlightPurposeId } from './schema';

export interface FlightPurpose {
  id: FlightPurposeId;
  name: string;
}

export const FLIGHT_PURPOSES: FlightPurpose[] = [
  { id: 'distance', name: '远距离' },
  { id: 'glide', name: '长滞空' },
  { id: 'stunt', name: '特技' },
  { id: 'indoor', name: '室内慢飞 · 奇型' },
];
