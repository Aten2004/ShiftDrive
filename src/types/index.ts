export type ThemeId = 'sky' | 'city' | 'mint';

export type Language = 'th' | 'en';

export type CarModelId = 'yaris' | 'cross';

export type CarColorId = 'white' | 'grey' | 'black' | 'red' | 'blue';

export type DriverSide = 'right' | 'left';

export type CompanionAppId = 'none' | 'spotify' | 'youtube' | 'ytmusic';

export type WeatherScenario = 'live' | 'sunny' | 'rain' | 'pm25';

export type WeatherCondition =
  | 'clear'
  | 'partlyCloudy'
  | 'cloudy'
  | 'rain'
  | 'storm'
  | 'haze';

export interface WeatherData {
  tempC: number;
  feelsLikeC: number;
  rainChance: number;
  pm25: number;
  condition: WeatherCondition;
  weatherCode: number;
  locationName: string;
  source: 'api' | 'fallback' | 'simulated';
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  titleTh: string;
  titleEn: string;
  locationTh: string;
  locationEn: string;
  address: string;
  offsetMinutesFromNow: number;
  lat: number;
  lng: number;
  distanceKm: number;
  etaMinutes: number;
  tag: 'site' | 'client' | 'warehouse' | 'audit';
}

export interface SavedPlace {
  id: string;
  labelTh: string;
  labelEn: string;
  query: string; // lat,lng or place search text
  address: string;
  lat: number;
  lng: number;
  icon: 'building' | 'hard-hat' | 'home' | 'pin';
  distanceKm: number;
  etaMinutes: number;
  companionApp: CompanionAppId;
  autoSplit: boolean;
}

export interface TripRecord {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  startCoords: string;
  endCoords: string;
  origin: string;
  destination: string;
  distanceKm: number;
  durationSec: number;
  avgSpeedKmh: number;
  synced: boolean;
}

export interface Obd2Telemetry {
  enabled: boolean;
  connected: boolean;
  deviceName: string;
  coolantC: number;
  batteryV: number;
  ecuSpeed: number;
  hybridSoc: number;
  evMode: boolean;
}

export interface IoTWebhookAction {
  id: string;
  name: string;
  method: 'GET' | 'POST';
  url: string;
  headers: string;
  body: string;
}

export interface CarCareItem {
  id: string;
  nameTh: string;
  nameEn: string;
  dueLabelTh: string;
  dueLabelEn: string;
  urgent: boolean;
}

export interface VoiceNote {
  id: string;
  createdAt: string;
  text: string;
  durationSec: number;
  mode: 'speech' | 'simulated';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'info' | 'android' | 'success' | 'warning';
  intentTag?: string;
}
