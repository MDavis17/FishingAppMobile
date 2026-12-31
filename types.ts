import { LatLng } from "react-native-maps";

export interface Location {
  name: string;
  coordinates: LatLng;
  generalLocationName?: string | null;
}

export interface LocationSelection {
  coordinates: LatLng;
  placeName?: string;
  generalLocationName?: string | null;
}

export interface SavedLocation {
  id: number;
  location: Location;
  didCatchFishHere: boolean;
  notes?: string | null;
  tripType?: TripType | null;
  lastFishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type SavedLocationCreatePayload = {
  location: Location;
  didCatchFishHere?: boolean;
  notes?: string | null;
  tripType?: TripType | null;
  tripId?: number | null;
};

export interface CatchEntry {
  id?: number;
  dateTime: string;
  species: string;
  weight?: number;
  length?: number;
  waterType: WaterType;
  location?: Location;
  bait?: string;
  isCatchPB?: boolean;
}

export interface CatchStat {
  type: string;
  value: number | boolean;
}

export interface IndividualCatch {
  id: number;
  time: string;
  length?: number;
  bait?: string;
  isPersonalBest?: boolean;
}

export interface SpeciesGroup {
  species: string;
  speciesImage?: string;
  count: number;
  largestLength?: number;
  includesPersonalBest?: boolean;
  catches: IndividualCatch[];
}

export interface TripCatchListResponse {
  stats: CatchStat[];
  speciesGroups: SpeciesGroup[];
}

export enum TripType {
  Surf = "Surf",
  Kayak = "Kayak",
  Boat = "Boat",
  Spearfishing = "Spearfishing",
  Pier = "Pier",
  FreeDiving = "Free Diving",
  Crabbing = "Crabbing",
  RockJetty = "Rock/Jetty",
  FlyFishing = "Fly Fishing",
}

export interface TripWeatherPreview {
  status: "ready" | "outside_window" | "unavailable";
  airTempF: number | null;
  weatherDescription: string | null;
  daysUntilForecast?: number | null;
}

export interface Trip {
  id: number;
  date: string;
  location: Location;
  catchList: CatchEntry[];
  catchSummary: string;
  personalBestCount: number;
  weatherPreview?: TripWeatherPreview | null;
  status: "Planned" | "Completed";
  tripType: TripType;
  targetSpecies?: Species[];
  notes?: string;
  savedLocationId?: number | null;
}

export interface Bait {
  name: string;
  imageUrl?: string;
}

export interface SpeciesCatchHistoryItem {
  id: number;
  dateTime: string;
  length?: number | null;
  weight?: number | null;
  generalLocationName?: string | null;
}

export interface MonthlyCatchCount {
  month: number;
  label: string;
  count: number;
}

export interface SpeciesCatchHistory {
  totalCatches: number;
  personalBest: SpeciesCatchHistoryItem | null;
  mostRecentCatch: SpeciesCatchHistoryItem | null;
  catches: SpeciesCatchHistoryItem[];
  monthlyCounts: MonthlyCatchCount[];
  averageCatchLength?: number | null;
  targetSuccessCount?: number;
  targetedTripCount?: number;
}

export interface TrophyCaseStats {
  speciesCaught: number;
  personalBestsThisYear: number;
  totalCatches: number;
  tripsCompleted: number;
}

export interface TrophyCaseSpeciesItem {
  speciesId: number | null;
  name: string;
  scientificName?: string | null;
  image?: string | null;
  group?: string | null;
  isFavorite: boolean;
  totalCaught: number;
  personalBestLength?: number | null;
  lengthUnits?: string | null;
}

export interface TrophyCaseResponse {
  stats: TrophyCaseStats;
  species: TrophyCaseSpeciesItem[];
}

export interface SpeciesImage {
  url: string;
  label: string;
}

export interface Species {
  id: number;
  name: string;
  scientificName?: string;
  waterType: WaterType;
  region: string;
  image: string;
  images?: SpeciesImage[] | null;
  isFavorite: boolean;
  kingdom?: string;
  description?: string;
  rangeMapUrl?: string;
  bestMonths?: number[];
  bestBaits?: Bait[];
  family?: string;
  avgLength?: string;
  lengthUnits?: string;
  lifespan?: string;
  depthRange?: string;
  group?: string | null;
}

export interface RangeData {
  polygons: RangePolygon[];
  centerLatitude: number;
  centerLongitude: number;
  latDelta: number;
  lngDelta: number;
}

export interface RangePolygon {
  coordinates: LatLng[];
  occurrenceProbability: number;
}

export interface InputError {
  inputId: string;
  message: string;
}

export enum WaterType {
  Freshwater = "Freshwater",
  Saltwater = "Saltwater",
  Brackish = "Brackish",
}

export type RootStackParamList = {
  MainApp: undefined;
  SelectLocation: {
    initialLocation: LatLng;
    onLocationSelected: (selection: LocationSelection) => void;
  };
  TripDetail: {
    trip: Trip;
    deleteTrip: () => void;
    markTripComplete: () => void;
  };
  EditTrip: {
    trip: Trip;
    onTripUpdated: (trip: Trip) => void;
  };
  NewTrip:
    | {
        presetLocation?: {
          name: string;
          coordinates: LatLng;
          generalLocationName?: string | null;
          tripType?: TripType | null;
        };
      }
    | undefined;
  ThemeSettings: undefined;
  Profile: undefined;
  SpeciesDetail: { species: Species };
  Trips: undefined;
  Research: undefined;
  Dashboard: undefined;
  Logbook: undefined;
  SpeciesHistory: { species: TrophyCaseSpeciesItem };
  SpeciesList: undefined;
  PlantList: undefined;
  SavedLocations: undefined;
};

export enum UserUnits {
  Imperial = "Imperial",
}

export enum TempUnits {
  Fahrenheit = "F",
  Celsius = "C",
}
