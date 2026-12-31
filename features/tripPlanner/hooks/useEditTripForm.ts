import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { Alert } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Location from "expo-location";
import { LatLng } from "react-native-maps";
import {
  InputError,
  LocationSelection,
  RootStackParamList,
  SavedLocation,
  Species,
  Trip,
  TripType,
} from "types";
import { updateTrip, UpdateTripPayload } from "../api/updateTrip";

type EditTripRouteProp = RouteProp<RootStackParamList, "EditTrip">;

type FormSnapshot = {
  dateIso: string;
  lat: number;
  lng: number;
  locationName: string;
  generalLocationName: string | null | undefined;
  status: Trip["status"];
  tripType: TripType;
  targetSpeciesIds: number[];
};

function buildSnapshot(
  date: Date,
  coordinates: LatLng,
  locationName: string,
  generalLocationName: string | null | undefined,
  status: Trip["status"],
  tripType: TripType,
  targetSpecies: Species[],
): FormSnapshot {
  return {
    dateIso: date.toISOString(),
    lat: coordinates.latitude,
    lng: coordinates.longitude,
    locationName: locationName.trim(),
    generalLocationName,
    status,
    tripType,
    targetSpeciesIds: [...targetSpecies.map((s) => s.id)].sort((a, b) => a - b),
  };
}

function snapshotsEqual(a: FormSnapshot, b: FormSnapshot): boolean {
  return (
    a.dateIso === b.dateIso &&
    a.lat === b.lat &&
    a.lng === b.lng &&
    a.locationName === b.locationName &&
    (a.generalLocationName ?? "") === (b.generalLocationName ?? "") &&
    a.status === b.status &&
    a.tripType === b.tripType &&
    a.targetSpeciesIds.length === b.targetSpeciesIds.length &&
    a.targetSpeciesIds.every((id, index) => id === b.targetSpeciesIds[index])
  );
}

type UpdateTripApiTrip = Partial<Trip> &
  Pick<Trip, "id" | "date" | "location" | "status" | "tripType">;

export default function useEditTripForm() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<EditTripRouteProp>();
  const { trip, onTripUpdated } = route.params;

  const initialDate = useMemo(() => new Date(trip.date), [trip.date]);
  const initialCoords = trip.location.coordinates;

  const [date, setDate] = useState<Date>(initialDate);
  const [status, setStatus] = useState<Trip["status"]>(trip.status);
  const [tripType, setTripType] = useState<TripType>(trip.tripType);
  const [selectedLocation, setSelectedLocation] =
    useState<LatLng>(initialCoords);
  const [currentLocation, setCurrentLocation] = useState<LatLng | null>(null);
  const [locationName, setLocationName] = useState(trip.location.name);
  const [generalLocationName, setGeneralLocationName] = useState<
    string | null | undefined
  >(trip.location.generalLocationName);
  const [targetSpecies, setTargetSpecies] = useState<Species[]>(
    trip.targetSpecies ?? [],
  );
  const [inputError, setInputError] = useState<InputError | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const initialSnapshotRef = useRef<FormSnapshot>(
    buildSnapshot(
      initialDate,
      initialCoords,
      trip.location.name,
      trip.location.generalLocationName,
      trip.status,
      trip.tripType,
      trip.targetSpecies ?? [],
    ),
  );

  const currentSnapshot = useMemo(
    () =>
      buildSnapshot(
        date,
        selectedLocation,
        locationName,
        generalLocationName,
        status,
        tripType,
        targetSpecies,
      ),
    [
      date,
      selectedLocation,
      locationName,
      generalLocationName,
      status,
      tripType,
      targetSpecies,
    ],
  );

  const isDirty = !snapshotsEqual(
    initialSnapshotRef.current,
    currentSnapshot,
  );

  const validateInputs = (): InputError | null => {
    if (!selectedLocation) {
      return {
        inputId: "location",
        message: "Please select a trip location.",
      };
    }

    if (!locationName.trim()) {
      return {
        inputId: "locationName",
        message: "Please give your trip location a name.",
      };
    }

    return null;
  };

  const onDateTimeChange = (selectedDate?: Date) => {
    if (selectedDate) {
      setDate(selectedDate);
      if (inputError?.inputId === "date") {
        setInputError(null);
      }
    }
  };

  const applySavedLocation = (saved: SavedLocation) => {
    const { location } = saved;
    setSelectedLocation(location.coordinates);
    setLocationName(location.name);
    setGeneralLocationName(location.generalLocationName);
    if (
      inputError?.inputId === "location" ||
      inputError?.inputId === "locationName"
    ) {
      setInputError(null);
    }
  };

  const handleSelectNewLocation = () => {
    navigation.navigate("SelectLocation", {
      initialLocation: selectedLocation,
      onLocationSelected: (selection: LocationSelection) => {
        setSelectedLocation(selection.coordinates);
        setGeneralLocationName(selection.generalLocationName);

        if (selection.placeName) {
          setLocationName((prev) =>
            prev.trim() ? prev : selection.placeName!.trim(),
          );
        }
      },
    });
  };

  const mergeUpdatedTrip = useCallback(
    (serverTrip: UpdateTripApiTrip): Trip => ({
      ...trip,
      ...serverTrip,
      catchList: trip.catchList,
      catchSummary: trip.catchSummary,
      personalBestCount: trip.personalBestCount,
      weatherPreview: trip.weatherPreview,
      notes: trip.notes,
      targetSpecies: serverTrip.targetSpecies ?? trip.targetSpecies,
    }),
    [trip],
  );

  const handleSave = async () => {
    const error = validateInputs();
    if (error) {
      setInputError(error);
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    const payload: UpdateTripPayload = {
      date: date.toISOString(),
      location: {
        coordinates: selectedLocation,
        name: locationName.trim(),
        ...(generalLocationName != null && generalLocationName !== ""
          ? { generalLocationName }
          : {}),
      },
      status,
      tripType,
      targetSpecies: targetSpecies.map(({ id, name }) => ({ id, name })),
    };

    try {
      const response = await updateTrip(trip.id, payload);

      if (!response.ok) {
        throw new Error("Failed to update trip");
      }

      const data = response.data as
        | { trip?: UpdateTripApiTrip }
        | UpdateTripApiTrip;
      const serverTrip =
        data && typeof data === "object" && "trip" in data && data.trip
          ? data.trip
          : data && typeof data === "object" && "id" in data
            ? (data as UpdateTripApiTrip)
            : null;

      const mergedTrip = mergeUpdatedTrip({
        ...(serverTrip ?? {}),
        id: trip.id,
        date:
          typeof serverTrip?.date === "string"
            ? serverTrip.date
            : date.toISOString(),
        location: serverTrip?.location ?? {
          coordinates: selectedLocation,
          name: locationName.trim(),
          generalLocationName,
        },
        status: serverTrip?.status ?? status,
        tripType: serverTrip?.tripType ?? tripType,
        targetSpecies: serverTrip?.targetSpecies ?? targetSpecies,
        savedLocationId:
          serverTrip?.savedLocationId ?? trip.savedLocationId ?? null,
      });

      if (typeof onTripUpdated === "function") {
        onTripUpdated(mergedTrip);
      }
      navigation.goBack();
    } catch (error) {
      console.error("Error updating trip:", error);
      setSaveError("Failed to save trip. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = useCallback(() => {
    if (!isDirty) {
      setInputError(null);
      navigation.goBack();
      return;
    }

    Alert.alert(
      "Discard changes?",
      "You have unsaved changes to this trip.",
      [
        { text: "Keep editing", style: "cancel" },
        {
          text: "Discard",
          style: "destructive",
          onPress: () => {
            setInputError(null);
            navigation.goBack();
          },
        },
      ],
    );
  }, [isDirty, navigation]);

  useEffect(() => {
    (async () => {
      const { status: permission } =
        await Location.requestForegroundPermissionsAsync();
      if (permission !== "granted") {
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setCurrentLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    })();
  }, []);

  return {
    date,
    status,
    setStatus,
    tripType,
    setTripType,
    onDateTimeChange,
    selectedLocation,
    setSelectedLocation,
    currentLocation,
    locationName,
    setLocationName,
    targetSpecies,
    setTargetSpecies,
    inputError,
    setInputError,
    handleSelectNewLocation,
    applySavedLocation,
    handleSave,
    handleCancel,
    isSaving,
    saveError,
  };
}