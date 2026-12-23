import type { CountryId } from './atlas';
import type { P2 } from './paint';

// The cities on the map. Give one a `pin` and it gets a pin up close and on the world map; the pin and
// its name lean that way, so neighbours don't cover each other. What its window says is in CITY_NOTES
// in content.ts, where small places close together can share a pin as `spots`.

export interface City {
  name: string;
  /** Longitude and latitude. */
  at: P2;
  /** Zhi Hang has been here. */
  pin?: 'left' | 'right';
  /** Which side the name goes, if not the way the pin leans. */
  side?: 'left' | 'right';
  /** The name goes by the tip of the pin instead of its head. */
  low?: boolean;
  /** Left off on phones. */
  minor?: boolean;
}

export const CITIES: Record<CountryId, City[]> = {
  japan: [
    { name: 'Tokyo', at: [139.7, 35.68], pin: 'right' },
    { name: 'Kamakura', at: [139.55, 35.32], pin: 'left', side: 'right', low: true },
    { name: 'Kyoto', at: [135.77, 35.01], pin: 'left' },
    { name: 'Nara', at: [135.83, 34.69], pin: 'right', low: true },
    { name: 'Sapporo', at: [141.35, 43.06] },
    { name: 'Sendai', at: [140.87, 38.27], side: 'left' },
    { name: 'Osaka', at: [135.5, 34.69], side: 'left' },
    { name: 'Hiroshima', at: [132.46, 34.4], side: 'left', minor: true },
    { name: 'Fukuoka', at: [130.4, 33.59], side: 'left', minor: true },
  ],
  china: [
    { name: 'Fuzhou', at: [119.3, 26.07], pin: 'right' },
    { name: 'Shanghai', at: [121.47, 31.23], pin: 'right' },
    { name: 'Beijing', at: [116.4, 39.9], pin: 'right' },
    { name: 'Taiyuan', at: [112.55, 37.87], pin: 'left' },
    { name: 'Guangzhou', at: [113.26, 23.13], side: 'left' },
    { name: 'Hong Kong', at: [114.17, 22.32] },
    { name: 'Wuhan', at: [114.3, 30.6], side: 'left', minor: true },
    { name: 'Chongqing', at: [106.55, 29.56], minor: true },
    { name: 'Chengdu', at: [104.07, 30.67], side: 'left' },
    { name: 'Xi’an', at: [108.94, 34.34], side: 'left' },
    { name: 'Kunming', at: [102.83, 24.88], minor: true },
    { name: 'Lhasa', at: [91.13, 29.65], side: 'left' },
    { name: 'Ürümqi', at: [87.62, 43.83] },
    { name: 'Harbin', at: [126.63, 45.75], side: 'left', minor: true },
  ],
  denmark: [
    { name: 'Copenhagen', at: [12.57, 55.68], pin: 'right', low: true },
    { name: 'Helsingør', at: [12.61, 56.04], pin: 'right' },
    { name: 'Frederiksborg Castle', at: [12.3, 55.93], pin: 'left' },
    { name: 'Aarhus', at: [10.2, 56.16], side: 'left', minor: true },
    { name: 'Odense', at: [10.39, 55.4] },
    { name: 'Aalborg', at: [9.92, 57.05], side: 'left' },
    { name: 'Esbjerg', at: [8.45, 55.47] },
  ],
  sweden: [
    { name: 'Lund', at: [13.19, 55.7], pin: 'right' },
    { name: 'Kullaberg', at: [12.52, 56.27], pin: 'left' },
    { name: 'Stockholm', at: [18.07, 59.33], side: 'left' },
    { name: 'Gothenburg', at: [11.97, 57.71] },
    { name: 'Uppsala', at: [17.64, 59.86], side: 'left', minor: true },
    { name: 'Linköping', at: [15.62, 58.41] },
    { name: 'Kalmar', at: [16.36, 56.66], side: 'left' },
  ],
  usa: [
    { name: 'New York', at: [-73.95, 40.68], pin: 'left' },
    { name: 'New Bern', at: [-77.04, 35.11], pin: 'right' },
    { name: 'Chapel Hill', at: [-79.06, 35.91], pin: 'left' },
    { name: 'Atlanta', at: [-84.39, 33.75], side: 'left' },
    { name: 'Miami', at: [-80.19, 25.76], side: 'left' },
    { name: 'Chicago', at: [-87.63, 41.88], side: 'left', minor: true },
    { name: 'Houston', at: [-95.37, 29.76], side: 'left' },
    { name: 'Dallas', at: [-96.8, 32.78], side: 'left', minor: true },
    { name: 'Denver', at: [-104.99, 39.74], minor: true },
    { name: 'Seattle', at: [-122.33, 47.61] },
    { name: 'San Francisco', at: [-122.42, 37.77], minor: true },
    { name: 'Los Angeles', at: [-118.24, 34.05] },
  ],
};

/** What a city is called in addresses and in CITY_NOTES: "New York" is new-york, "Helsingør" is helsingor. */
export const slug = (name: string) => 
  name
    .toLowerCase()
    .replace(/ø/g, 'o')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]+/g, '-');

export const PINNED = Object.values(CITIES).flatMap((cities) => cities.filter((city) => city.pin));
