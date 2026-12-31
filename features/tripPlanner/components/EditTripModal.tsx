import React, { useState } from "react";
import { SafeAreaView, ScrollView, View } from "react-native";
import { Text, useTheme } from "react-native-paper";
import PrimaryButton from "common/components/buttons/PrimaryButton";
import TertiaryButton from "common/components/buttons/TertiaryButton";
import useEditTripForm from "../hooks/useEditTripForm";
import TripPlannerFormFields from "./TripPlannerFormFields";
import SavedLocationPickerSheet from "./SavedLocationPickerSheet";
import { tripPlannerFormStyles as styles } from "../tripPlannerFormStyles";

export default function EditTripModal() {
  const theme = useTheme();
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
    handleSelectNewLocation,
    applySavedLocation,
    handleSave,
    handleCancel,
    isSaving,
    saveError,
  } = useEditTripForm();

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
          date={date}
          onDateTimePickerChange={(_event, selectedDate) => {
            onDateTimeChange(selectedDate);
          }}
          status={status}
          onStatusChange={setStatus}
          tripType={tripType}
          onTripTypeChange={setTripType}
          targetSpecies={targetSpecies}
          onTargetSpeciesChange={setTargetSpecies}
          inputError={inputError}
        />
      </ScrollView>

      {saveError ? (
        <Text style={[styles.errorText, { marginHorizontal: 16 }]}>
          {saveError}
        </Text>
      ) : null}

      <View
        style={[
          styles.buttonContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <TertiaryButton onPress={handleCancel} textColor="red">
          Cancel
        </TertiaryButton>
        <PrimaryButton onPress={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save Changes"}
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