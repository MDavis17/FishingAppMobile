import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Badge, useTheme } from "react-native-paper";
import { DEFAULT_FILTERS, TripListFilters } from "../hooks/useTripList";
import TripFilterDialog from "./TripFilterDialog";

interface Props {
  filters: TripListFilters;
  onReplaceFilters: (filters: TripListFilters) => void;
  onAddTrip?: () => void;
  tintColor?: string;
}

function countActiveFilterGroups(filters: TripListFilters): number {
  let count = 0;
  if (filters.status !== DEFAULT_FILTERS.status) {
    count += 1;
  }
  if (filters.dateSort !== DEFAULT_FILTERS.dateSort) {
    count += 1;
  }
  if (filters.tripTypes.length > 0) {
    count += 1;
  }
  return count;
}

export default function TripListHeader({
  filters,
  onReplaceFilters,
  onAddTrip,
  tintColor,
}: Props) {
  const theme = useTheme();
  const [dialogVisible, setDialogVisible] = useState(false);
  const activeFilterCount = useMemo(
    () => countActiveFilterGroups(filters),
    [filters],
  );
  const color = tintColor ?? theme.colors.onPrimary;

  return (
    <>
      <View style={styles.actions}>
        {onAddTrip ? (
          <Pressable
            onPress={onAddTrip}
            accessibilityRole="button"
            accessibilityLabel="Create a trip"
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
          >
            <MaterialCommunityIcons name="plus" size={24} color={color} />
          </Pressable>
        ) : null}
        <View style={styles.filterButtonWrap}>
          <Pressable
            onPress={() => setDialogVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Filter trips"
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
          >
            <MaterialCommunityIcons
              name="filter-variant"
              size={24}
              color={color}
            />
          </Pressable>
          {activeFilterCount > 0 ? (
            <Badge size={16} style={styles.badge}>
              {activeFilterCount}
            </Badge>
          ) : null}
        </View>
      </View>
      <TripFilterDialog
        visible={dialogVisible}
        filters={filters}
        onDismiss={() => setDialogVisible(false)}
        onApply={onReplaceFilters}
      />
    </>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  filterButtonWrap: {
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: 2,
    right: 4,
  },
});