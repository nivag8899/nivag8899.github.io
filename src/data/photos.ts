import type { ImageMetadata } from 'astro';
import moods from './moods.json';

// Every photo under src/assets/photos, imported so astro:assets can generate
// responsive, metadata-free variants at build time.
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.jpg', { eager: true });

export interface Photo {
  id: string;
  title: string;
  src: ImageMetadata;
  /** Subdued average colour, used for the lightbox glow. */
  mood: string;
  /** CSS object-position for the wide 21:9 lead crop (default: centred). */
  pos?: string;
}

export interface Album {
  id: string;
  title: string;
  note: string;
  photos: Photo[];
}

function photo(id: string, title: string, pos?: string): Photo {
  const mod = files[`../assets/photos/${id}.jpg`];
  if (!mod) throw new Error(`Missing photo file: src/assets/photos/${id}.jpg`);
  return { id, title, src: mod.default, mood: (moods as Record<string, string>)[id] ?? '#1a2433', pos };
}

export const albums: Album[] = [
  {
    id: 'beijing',
    title: 'Beijing',
    note: 'Rooftops, blue hour and the CBD skyline.',
    photos: [
      photo('rooftop-wind', 'The CBD at blue hour', '50% 25%'),
      photo('bj-2', 'Skyline at dusk'),
      photo('bj-3', 'Light trails toward the CBD'),
      photo('bj-5', 'The CBD at night'),
      photo('bj-8', 'Wangjing SOHO'),
      photo('bj-7', 'White stupa at dusk'),
      photo('bj-9', 'Old city at dusk'),
      photo('bj-10', 'A city lake from above'),
    ],
  },
  {
    id: 'summer-palace',
    title: 'Summer Palace & Western Hills',
    note: 'Winter evenings on the lake and an autumn hike west of the city.',
    photos: [
      photo('summer-1', 'Moonrise, Summer Palace', '50% 32%'),
      photo('summer-3', 'Jade Spring Hill across the frozen lake'),
      photo('summer-2', 'Reeds against the low sun'),
      photo('hike-2', 'Autumn in the Western Hills'),
      photo('hike-8', 'Moon over the ridge'),
      photo('hike-4', 'Two cats on the trail'),
    ],
  },
  {
    id: 'qingdao',
    title: 'Qingdao & Laoshan',
    note: 'A summer by the sea, mostly from rooftops.',
    photos: [
      photo('qd-5', 'Qingdao at night'),
      photo('qd-3', 'Blue hour over the city'),
      photo('qd-1', 'Old town in the haze'),
      photo('qd-4', 'Container port'),
      photo('qd-6', 'Pier at dusk'),
      photo('laoshan-3', 'Granite cliff, Laoshan'),
      photo('laoshan-1', 'The coast from Laoshan'),
      photo('laoshan-4', 'Cat on the rocks'),
    ],
  },
  {
    id: 'chongqing',
    title: 'Chongqing',
    note: 'The fog city, stacked in layers.',
    photos: [
      photo('cq-1', 'Hongyadong at night'),
      photo('cq-2', 'Interchange'),
      photo('cq-5', 'Pavilions above the river'),
      photo('cq-7', 'Street canyon'),
      photo('cq-6', 'Waterfall in the gorge'),
    ],
  },
  {
    id: 'california',
    title: 'California',
    note: 'A semester at Berkeley, and the trips around it.',
    photos: [
      photo('berk-6', 'The Bay from the Berkeley Hills'),
      photo('yose-4', 'Valley View, Yosemite'),
      photo('berk-3', 'Berkeley Marina at sunset'),
      photo('yose-1', 'Waterfall, Yosemite'),
      photo('berk-5', 'A tree by the Bay'),
      photo('yose-8', 'Chinatown, San Francisco'),
    ],
  },
];

export const allPhotos: Photo[] = albums.flatMap((a) => a.photos);

/** Gallery order within an album: the first landscape frame leads, so the wide crop never cuts a portrait. */
export function leadFirst(photos: Photo[]): Photo[] {
  const i = photos.findIndex((p) => p.src.width >= p.src.height);
  return i > 0 ? [photos[i], ...photos.filter((_, k) => k !== i)] : photos;
}

/** Every photo in the order the gallery shows it (also used by the contact sheet). */
export const galleryPhotos: Photo[] = albums.flatMap((a) => leadFirst(a.photos));

const byId = new Map(allPhotos.map((p) => [p.id, p]));
export function getPhoto(id: string): Photo {
  const p = byId.get(id);
  if (!p) throw new Error(`Unknown photo id: ${id}`);
  return p;
}

// Shown on the home page, in this order.
export const heroPhoto = getPhoto('rooftop-wind');
export const featured: Photo[] = [
  'summer-1', 'qd-5', 'laoshan-3', 'cq-5', 'yose-4', 'bj-8', 'summer-3', 'berk-6',
].map(getPhoto);
