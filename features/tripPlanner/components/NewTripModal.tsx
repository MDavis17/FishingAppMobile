import React, { useMemo, useRef, useState } from "react";
import { Platform, SafeAreaView, ScrollView, View } from "react-native";
import { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "react-native-paper";
import PrimaryButton from "common/components/buttons/PrimaryButton";
import TertiaryButton from "common/components/buttons/TertiaryButton";
import { Location } from "types";
import useTripConditions from "../hooks/useTripConditions";
import TripConditionsCard from "./TripConditionsCard";
import TripTidesCard from "./TripTidesCard";
import useNewTripForm from "../hooks/useNewTripForm";
import TripPlannerFormFields from "./TripPlannerFormFields";
import SavedLocationPickerSheet from "./SavedLocationPickerSheet";
import { tripPlannerFormStyles as styles } from "../tripPlannerFormStyles";

export default function NewTripModal() {
  const theme = useTheme();
  const navigation = useNavigation();
  const [savedLocationsPickerVisible, setSavedLocationsPickerVisible] =
    useState(false);
  const {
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
    isSaving,
    saveError,
  } = useNewTripForm();

  const tripDate = date ?? new Date();
  const latestDateRef = useRef(tripDate);
  const [forecastDate, setForecastDate] = useState(tripDate);

  const commitForecastDate = (nextDate: Date) => {
    setForecastDate((current) =>
      current.getTime() === nextDate.getTime() ? current : nextDate,
    );
  };

  const handleDateTimeChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    if (event.type === "set" && selectedDate) {
      latestDateRef.current = selectedDate;
      onDateTimeChange(selectedDate);
      if (Platform.OS === "android") {
        commitForecastDate(selectedDate);
      }
      return;
    }

    if (event.type === "dismissed") {
      commitForecastDate(latestDateRef.current);
    }
  };

  const plannerLocation: Location = useMemo(
    () => ({
      name: locationName.trim() || "Trip location",
      coordinates: selectedLocation ?? { latitude: 0, longitude: 0 },
    }),
    [locationName, selectedLocation?.latitude, selectedLocation?.longitude],
  );

  const dateIso = forecastDate.toISOString();
  const hasLocation = selectedLocation != null;

  const {
    conditions,
    status: conditionsStatus,
    tides,
    tidesStatus,
    tidesLoading,
  } = useTripConditions(plannerLocation, dateIso, {
    enabled: hasLocation,
  });

  if (!selectedLocation) {
    return null;
  }

  const forecastSection = (
    <View style={styles.forecastSection}>
      <TripConditionsCard conditions={conditions} status={conditionsStatus} />
      <TripTidesCard
        tides={tides}
        tidesStatus={tidesStatus}
        isLoading={tidesLoading}
        tripDateIso={dateIso}
      />
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <TripPlannerFormFields
          selectedLocation={selectedLocation}
          currentLocation={currentLocation}
          onSelectCurrentLocation={() => {
            if (currentLocation) {
              setSelectedLocation(currentLocation);
            }
          }}
          onSelectNewLocation={handleSelectNewLocation}
          onOpenSavedLocations={() => setSavedLocationsPickerVisible(true)}
          locationName={locationName}
          onLocationNameChange={setLocationName}
          date={date ?? new Date()}
          onDateTimePickerChange={handleDateTimeChange}
          status={status}
          onStatusChange={setStatus}
          tripType={tripType}
          onTripTypeChange={setTripType}
          targetSpecies={targetSpecies}
          onTargetSpeciesChange={setTargetSpecies}
          inputError={inputError}
          forecastSection={forecastSection}
          saveError={saveError}
        />
      </ScrollView>

      <View
        style={[
          styles.buttonContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <TertiaryButton
          onPress={() => {
            setInputError(null);
            navigation.goBack();
          }}
          textColor="red"
        >
          Cancel
        </TertiaryButton>
        <PrimaryButton onPress={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save Trip"}
        </PrimaryButton>
      </View>

      {savedLocationsPickerVisible ? (
        <SavedLocationPickerSheet
          visible
          currentCoordinates={selectedLocation}
          onDismiss={() => setSavedLocationsPickerVisible(false)}
          onConfirm={applySavedLocation}
        />
      ) : null}
    </SafeAreaView>
  );
}