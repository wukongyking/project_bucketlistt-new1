export type DifficultyLevel = 'beginner' | 'moderate' | 'challenging' | 'extreme';

export type NearbyCategory =
  | 'restaurant'
  | 'lodging'
  | 'atm'
  | 'hospital'
  | 'gas_station';

export interface GeoCameraPreset {
  lat: number;
  lng: number;
  altitude: number;
  range: number;
  tilt: number;
  heading: number;
}

export interface Activity {
  id: string;
  title: string;
  category: 'bungee' | 'rafting' | 'paragliding' | 'trekking' | 'camping' | 'water' | 'snow';
  priceInr: number;
  durationLabel: string;
  difficulty: DifficultyLevel;
  bookingSlug: string;
  bookingUrl: string;
}

export interface DestinationPhoto {
  id: string;
  url: string;
  alt: string;
  caption?: string;
}

export interface PovVideo {
  id: string;
  activityTitle: string;
  provider: 'youtube' | 'instagram';
  videoIdOrUrl: string;
  title: string;
  creatorName: string;
  creatorHandle: string;
  originalPostUrl: string;
  durationLabel: string;
  isApproved: boolean;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  stateLabel: string;
  formattedAddress: string;
  camera: GeoCameraPreset;
  shortDescription: string;
  bestSeason: string;
  difficultySummary: string;
  safetyInfo: string[];
  defaultRadiusMeters: number;
  heroAccent: string;
  activities: Activity[];
  photos: DestinationPhoto[];
  povVideos: PovVideo[];
}

export interface NearbyPlaceItem {
  placeId: string;
  category: NearbyCategory;
  name: string;
  rating?: number;
  userRatingCount?: number;
  priceLevel?: 'INEXPENSIVE' | 'MODERATE' | 'EXPENSIVE' | 'VERY_EXPENSIVE';
  isOpenNow?: boolean;
  distanceMeters: number;
  location: { lat: number; lng: number };
  formattedAddress?: string;
  photoUri?: string;
  googleMapsUri?: string;
  source: 'google_places' | 'local_preview';
}

export interface ImHereState {
  status: 'idle' | 'locating' | 'active_in_destination' | 'active_nearby_only' | 'denied' | 'unavailable';
  userCoords?: { lat: number; lng: number };
  matchedDestination?: Destination;
  distanceToDestinationMeters?: number;
  radiusMeters: number;
  message?: string;
}
