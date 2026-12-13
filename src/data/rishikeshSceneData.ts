export type ActivityFocusId =
  | 'overview'
  | 'bungee'
  | 'rafting'
  | 'camp'
  | 'zipline'
  | 'waterfall'
  | 'ghat';

export interface SceneCameraTarget {
  id: ActivityFocusId;
  label: string;
  shortLabel: string;
  howItWorks: string;
  priceInr?: number;
  bookingSlug?: string;
  position: [number, number, number];
  lookAt: [number, number, number];
}

export interface SurroundingPhotoSpot {
  id: string;
  name: string;
  kind: 'Activity' | 'Stay' | 'Cafe' | 'Landmark';
  distanceLabel: string;
  rating: number;
  description: string;
  photoUrl: string;
  lat: number;
  lng: number;
  worldPos: [number, number, number];
  focusId: ActivityFocusId;
}

export const RISHIKESH_OVERVIEW_PRESET: SceneCameraTarget = {
  id: 'overview',
  label: 'Full Rishikesh Valley',
  shortLabel: 'Valley Overview',
  howItWorks:
    'Double-click anywhere on the map to zoom & inspect like Google Maps, or pick an activity slide.',
  position: [36, 25, 40],
  lookAt: [0, 3, 0],
};

export const RISHIKESH_CAMERA_PRESETS: SceneCameraTarget[] = [
  {
    id: 'bungee',
    label: '83m Bungee Cliff',
    shortLabel: 'Bungee Jump',
    howItWorks:
      'Step onto the 83m cantilevered steel platform at Mohanchatti and freefall over the Ganga gorge on a calibrated elastic cord.',
    priceInr: 3700,
    bookingSlug: 'rishikesh-bungee-83m',
    position: [-10.8, 13.8, 9.2],
    lookAt: [-5.6, 8.6, 2],
  },
  {
    id: 'rafting',
    label: '16km River Rafting',
    shortLabel: 'River Rafting',
    howItWorks:
      'Launch at Shivpuri and ride Grade III–IV white-water rapids past cobble beaches and lush Himalayan canyon slopes.',
    priceInr: 1299,
    bookingSlug: 'rishikesh-rafting-16km',
    position: [8.8, 6.8, 9.5],
    lookAt: [0.6, 1.8, 1.5],
  },
  {
    id: 'camp',
    label: 'Riverside Beach Camp',
    shortLabel: 'Camping',
    howItWorks:
      'Relax in riverside tents on clean sandy Ganga banks with evening bonfires, acoustic nights, and morning rapid starts.',
    priceInr: 1699,
    bookingSlug: 'rishikesh-riverside-camping',
    position: [-12.2, 6.6, -17.2],
    lookAt: [-6.8, 2.3, -13],
  },
  {
    id: 'zipline',
    label: 'Canyon Zipline (Flying Fox)',
    shortLabel: 'Zipline',
    howItWorks:
      'Clip onto twin steel cables spanning across the Himalayan gorge above Lakshman Jhula at speeds up to 140 km/h.',
    priceInr: 1900,
    bookingSlug: 'rishikesh-flying-fox',
    position: [12.8, 15.6, -3.5],
    lookAt: [-1.2, 10.8, -10],
  },
  {
    id: 'waterfall',
    label: 'Neer Garh Waterfall Trek',
    shortLabel: 'Waterfall',
    howItWorks:
      'Hike up misty forest trails to a multi-tier Himalayan waterfall cascading into an emerald-turquoise plunge pool.',
    position: [-6.2, 9.2, 3.2],
    lookAt: [-13.8, 6.2, -4],
  },
  {
    id: 'ghat',
    label: 'Triveni Ghat & Ganga Aarti',
    shortLabel: 'Ganga Aarti',
    howItWorks:
      'Walk Ram Jhula, sandstone Ganga Aarti steps, Parmarth Niketan Shiva monument, and the Beatles meditation domes.',
    position: [-4.8, 8.6, 19.5],
    lookAt: [5.5, 3.0, 13.2],
  },
];

export const RISHIKESH_SURROUNDING_SPOTS: SurroundingPhotoSpot[] = [
  {
    id: 'spot-mohanchatti',
    name: 'Mohanchatti Bungee',
    kind: 'Activity',
    distanceLabel: '0.1 km',
    rating: 4.9,
    description: 'India’s highest fixed-platform 83m bungee & giant swing gorge.',
    photoUrl: '/media/rishikesh/ganga-bend.png',
    lat: 30.1292,
    lng: 78.3827,
    worldPos: [-6, 12.5, 2],
    focusId: 'bungee',
  },
  {
    id: 'spot-shivpuri',
    name: 'Shivpuri Rapids',
    kind: 'Activity',
    distanceLabel: '1.2 km',
    rating: 4.8,
    description: 'Main dispatch bank for 16 km Grade III–IV Ganga river rafting.',
    photoUrl: '/media/rishikesh/rafting-rapids.png',
    lat: 30.1365,
    lng: 78.3921,
    worldPos: [0.5, 3.2, 2],
    focusId: 'rafting',
  },
  {
    id: 'spot-camp',
    name: 'Ganga Sandbank Camp',
    kind: 'Stay',
    distanceLabel: '1.6 km',
    rating: 4.7,
    description: 'Riverside dome & Swiss camps with bonfires along the calm river bend.',
    photoUrl: '/media/rishikesh/morning-rafting.jpg',
    lat: 30.128,
    lng: 78.374,
    worldPos: [-6.9, 4.8, -13],
    focusId: 'camp',
  },
  {
    id: 'spot-jhula',
    name: 'Lakshman Jhula & Zipline',
    kind: 'Activity',
    distanceLabel: '2.1 km',
    rating: 4.9,
    description: 'Twin canyon zipline cables soaring above Lakshman Jhula & Tera Manzil temple.',
    photoUrl: '/media/rishikesh/lakshman-jhula.png',
    lat: 30.1262,
    lng: 78.3298,
    worldPos: [-1, 12.8, -10],
    focusId: 'zipline',
  },
  {
    id: 'spot-waterfall',
    name: 'Neer Garh Waterfall',
    kind: 'Landmark',
    distanceLabel: '1.4 km',
    rating: 4.8,
    description: 'Scenic tiered waterfall & emerald plunge pool tucked in the forest cliffs.',
    photoUrl: '/media/rishikesh/rafting-crew.png',
    lat: 30.1415,
    lng: 78.3342,
    worldPos: [-14.2, 8.2, -4],
    focusId: 'waterfall',
  },
  {
    id: 'spot-ghat',
    name: 'Triveni Ghat & Ram Jhula',
    kind: 'Landmark',
    distanceLabel: '2.4 km',
    rating: 4.9,
    description: 'Sacred Ganga Aarti steps, Parmarth Shiva statue & Beatles meditation domes.',
    photoUrl: '/media/rishikesh/morning-rafting.jpg',
    lat: 30.1049,
    lng: 78.2974,
    worldPos: [5.5, 5.8, 13.5],
    focusId: 'ghat',
  },
];
