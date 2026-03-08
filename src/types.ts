export type District = 'Downtown' | 'Cloverdale' | 'Garden District' | 'East Montgomery' | 'North Montgomery';

export type SurgeMode = 'ON' | 'OFF' | 'AUTO';

export interface DistrictStatus {
  name: District;
  weather: 'Clear' | 'Rain' | 'Storm' | 'Flood';
  surgeMode: SurgeMode;
  isSurgeActive: boolean;
}

export interface Report {
  id: number;
  text: string;
  receiveTime: string;
  intent: string;
  isEmergency: boolean;
  processedTime: string;
  isWeatherRelated?: boolean;
  divertedBySurge?: boolean;
}
