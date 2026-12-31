import React, { ReactNode } from "react";
import { View } from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { SegmentedButtons, Text, TextInput, useTheme } from "react-native-paper";
import { LatLng } from "react-native-maps";
import MapWindow from "common/components/MapWindow";
import DropdownSelect from "common/components/DropdownSelect";
import VerticalSecondaryButton from "common/components/buttons/VerticalSecondaryButton";
import { InputError, Species, TripType } from "types";
import SpeciesChipSelector from "./SpeciesChipSelector";
import { TRIP_TYPE_ICONS } from "../constants";
import { tripPlannerFormStyles as styles } from "../tripPlannerFormStyles";

const TRIP_TYPE_OPTIONS = (Object.values(TripType) as TripType[]).map(
  (value) => ({
    value,
    label: value,
    icon: TRIP_TYPE_ICONS[value],
  }),
);

export interface TripPlannerFormFieldsProps {
  selectedLocation: LatLng;
  currentLocation: LatLng | null;
  onSelectCurrentLocation: () => void;
  onSelectNewLocation: () => void;
  onOpenSavedLocations: () => void;
  locationName: string;
  onLocationNameChange: (value: string) => void;
  date: Date;
  onDateTimePickerChange: (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => void;
  status: "Planned" | "Completed";
  onStatusChange: (value: "Planned" | "Completed") => void;
  tripType: TripType;
  onTripTypeChange: (value: TripType) => void;
  targetSpecies: Species[];
  onTargetSpeciesChange: (species: Species[]) => void;
  inputError: InputError | null;
  forecastSection?: ReactNode;
  saveError?: string | null;
}

export default function TripPlannerFormFields({
  selectedLocation,
  currentLocation,
  onSelectCurrentLocation,
  onSelectNewLocation,
  onOpenSavedLocations,
  locationName,
  onLocationNameChange,
  date,
  onDateTimePickerChange,
  status,
  onStatusChange,
  tripType,
  onTripTypeChange,
  targetSpecies,
  onTargetSpeciesChange,
  inputError,
  forecastSection,
  saveError,
}: TripPlannerFormFieldsProps) {
  const theme = useTheme();

  return (
    <>
      <View style={styles.mapContainer}>
        <MapWindow isViewOnly selectedLocation={selectedLocation} />
        <View style={styles.mapActionsContainer}>
          <View style={styles.mapActionButton}>
            <VerticalSecondaryButton
              icon="crosshairs-gps"
              onPress={() => {
                if (currentLocation) {
                  onSelectCurrentLocation();
                }
              }}
            >
              Current Location
            </VerticalSecondaryButton>
          </View>
          <View style={styles.mapActionButton}>
            <VerticalSecondaryButton
              icon="map-outline"
              onPress={onSelectNewLocation}
            >
              Select Location
            </VerticalSecondaryButton>
          </View>
          <View style={styles.mapActionButton}>
            <VerticalSecondaryButton
              icon="bookmark-outline"
              onPress={onOpenSavedLocations}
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
          onChangeText={onLocationNameChange}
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
          value={date}
          mode="datetime"
          display="default"
          onChange={onDateTimePickerChange}
        />
        {inputError?.inputId === "date" && (
          <Text style={styles.errorText}>{inputError.message}</Text>
        )}
      </View>

      {forecastSection}

      <View>
        <Text variant="titleMedium" style={styles.label}>
          Trip Status
        </Text>
        <SegmentedButtons
          value={status}
          onValueChange={(value) =>
            onStatusChange(value as "Planned" | "Completed")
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
          onChange={onTripTypeChange}
        />
      </View>

      <SpeciesChipSelector
        selectedSpecies={targetSpecies}
        onSelectedSpeciesChange={onTargetSpeciesChange}
      />
      {saveError ? <Text style={styles.errorText}>{saveError}</Text> : null}
    </>
  );
}