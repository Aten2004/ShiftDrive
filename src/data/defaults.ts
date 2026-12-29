import type { CarColorId, SavedPlace, WeatherData } from '../types';

export const DEFAULT_COORDS = {
  lat: 13.7563,
  lng: 100.5018,
  name: 'Bangkok',
};

export const CAR_COLORS: Array<{ id: CarColorId; hex: string; labelTh: string; labelEn: string }> = [
  { id: 'white', hex: '#eef1f4', labelTh: 'ขาว', labelEn: 'White' },
  { id: 'grey', hex: '#7f8790', labelTh: 'เทา', labelEn: 'Grey' },
  { id: 'black', hex: '#1e2228', labelTh: 'ดำ', labelEn: 'Black' },
  { id: 'red', hex: '#b91c1c', labelTh: 'แดง', labelEn: 'Red' },
  { id: 'blue', hex: '#1d4ed8', labelTh: 'น้ำเงิน', labelEn: 'Blue' },
];

export const SAVED_PLACES: SavedPlace[] = [
  {
    id: 'place-office',
    labelTh: 'ออฟฟิศ',
    labelEn: 'Office',
    query: '13.7219,100.5295',
    address: 'Sathorn Square, Bangkok',
    lat: 13.7219,
    lng: 100.5295,
    icon: 'building',
    distanceKm: 0,
    etaMinutes: 0,
    companionApp: 'youtube',
    autoSplit: false,
  },
  {
    id: 'place-site-a',
    labelTh: 'ไซต์งาน A',
    labelEn: 'Site A',
    query: '13.6682,100.6335',
    address: 'Bangna-Trad Km.4, Bangkok',
    lat: 13.6682,
    lng: 100.6335,
    icon: 'hard-hat',
    distanceKm: 0,
    etaMinutes: 0,
    companionApp: 'youtube',
    autoSplit: false,
  },
  {
    id: 'place-site-b',
    labelTh: 'ไซต์งาน B',
    labelEn: 'Site B',
    query: '13.7285,100.7495',
    address: 'Lat Krabang Industrial, Bangkok',
    lat: 13.7285,
    lng: 100.7495,
    icon: 'pin',
    distanceKm: 0,
    etaMinutes: 0,
    companionApp: 'spotify',
    autoSplit: false,
  },
  {
    id: 'place-home',
    labelTh: 'บ้าน',
    labelEn: 'Home',
    query: '13.8161,100.4498',
    address: 'Ratchaphruek Rd, Nonthaburi',
    lat: 13.8161,
    lng: 100.4498,
    icon: 'home',
    distanceKm: 0,
    etaMinutes: 0,
    companionApp: 'none',
    autoSplit: false,
  },
];

export const WEATHER_FALLBACK: WeatherData = {
  tempC: 30,
  feelsLikeC: 33,
  rainChance: 20,
  pm25: 0,
  condition: 'partlyCloudy',
  weatherCode: 2,
  locationName: 'Bangkok',
  source: 'fallback',
  updatedAt: new Date().toISOString(),
};
