import React, { useMemo, useRef, useState } from "react";
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import {
  SegmentedButtons,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import MapWindow from "common/components/MapWindow";
import DropdownSelect from "common/components/DropdownSelect";
import PrimaryButton from "common/components/buttons/PrimaryButton";
import TertiaryButton from "common/components/buttons/TertiaryButton";
import { Location, TripType } from "types";
import useTripConditions from "../hooks/useTripConditions";
import TripConditionsCard from "./TripConditionsCard";
import TripTidesCard from "./TripTidesCard";
import { TRIP_TYPE_ICONS } from "../constants";
import useNewTripForm from "../hooks/useNewTripForm";
import SpeciesChipSelector from "./SpeciesChipSelector";
import VerticalSecondaryButton from "common/components/buttons/VerticalSecondaryButton";
import SavedLocationPickerSheet from "./SavedLocationPickerSheet";

const TRIP_TYPE_OPTIONS = (Object.values(TripType) as TripType[]).map(
  (value) => ({
    value,
    label: value,
    icon: TRIP_TYPE_ICONS[value],
  }),
);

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

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.mapContainer}>
          <MapWindow isViewOnly selectedLocation={selectedLocation} />
          <View style={styles.mapActionsContainer}>
            <View style={styles.mapActionButton}>
              <VerticalSecondaryButton
                icon="crosshairs-gps"
                onPress={() => {
                  if (currentLocation) {
                    setSelectedLocation(currentLocation);
                  }
                }}
              >
                Current Location
              </VerticalSecondaryButton>
            </View>

            <View style={styles.mapActionButton}>
              <VerticalSecondaryButton
                icon="map-outline"
                onPress={handleSelectNewLocation}
              >
                Select Location
              </VerticalSecondaryButton>
            </View>
            <View style={styles.mapActionButton}>
              <VerticalSecondaryButton
                icon="bookmark-outline"
                onPress={() => setSavedLocationsPickerVisible(true)}
              >
                Saved Locations
              </VerticalSecondaryButton>
            </View>
          </View>
        </View>

        {inputError?.inputId === "location" && (
          <Text style={styles.errorText}>{inputError.message}</Text>
        )}

        <View>
          <TextInput
            mode="outlined"
            label="Location Name"
            value={locationName}
            onChangeText={setLocationName}
            style={[
              styles.input,
              inputError?.inputId === "locationName" && styles.errorInput,
            ]}
          />
          {inputError?.inputId === "locationName" && (
            <Text style={styles.errorText}>{inputError.message}</Text>
          )}
        </View>

        <View>
          <Text variant="titleMedium" style={styles.label}>
            Trip Date & Time
          </Text>
          <DateTimePicker
            value={date ?? new Date()}
            mode="datetime"
            display="default"
            onChange={handleDateTimeChange}
          />
          {inputError?.inputId === "date" && (
            <Text style={styles.errorText}>{inputError.message}</Text>
          )}
        </View>

        <View style={styles.forecastSection}>
          <TripConditionsCard
            conditions={conditions}
            status={conditionsStatus}
          />
          <TripTidesCard
            tides={tides}
            tidesStatus={tidesStatus}
            isLoading={tidesLoading}
            tripDateIso={dateIso}
          />
        </View>

        <View>
          <Text variant="titleMedium" style={styles.label}>
            Trip Status
          </Text>
          <SegmentedButtons
            value={status}
            onValueChange={(value) =>
              setStatus(value as "Planned" | "Completed")
            }
            buttons={[
              { value: "Planned", label: "Planned" },
              { value: "Completed", label: "Completed" },
            ]}
            theme={{
              colors: {
                secondaryContainer: theme.colors.secondary,
                onSecondaryContainer: theme.colors.onSecondary,
              },
            }}
            style={styles.statusButtons}
          />
        </View>

        <View style={styles.tripTypeContainer}>
          <DropdownSelect
            label="Trip Type"
            value={tripType}
            options={TRIP_TYPE_OPTIONS}
            onChange={setTripType}
          />
        </View>

        <SpeciesChipSelector
          selectedSpecies={targetSpecies}
          onSelectedSpeciesChange={setTargetSpecies}
        />
        {saveError && <Text style={styles.errorText}>{saveError}</Text>}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  mapContainer: {
    height: 260,
    width: "100%",
    marginBottom: 12,
    borderRadius: 5,
  },
  mapActionsContainer: {
    flexDirection: "row",
    alignSelf: "center",
    paddingVertical: 8,
    gap: 8,
  },
  mapActionButton: {
    flex: 1,
  },
  input: {
    marginVertical: 6,
    backgroundColor: "white",
  },
  errorInput: {
    borderColor: "red",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginBottom: 8,
  },
  buttonContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    marginBottom: 6,
  },
  forecastSection: {
    gap: 12,
    marginVertical: 12,
  },
  statusButtons: {
    marginBottom: 12,
  },
  tripTypeContainer: {
    marginBottom: 12,
    zIndex: 2,
  },
});
