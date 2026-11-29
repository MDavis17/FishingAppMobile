import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Badge, IconButton, TextInput, useTheme } from "react-native-paper";
import {
  DEFAULT_TROPHY_CASE_FILTERS,
  TrophyCaseListFilters,
} from "../hooks/useFilteredTrophyCaseList";
import TrophyCaseFilterDialog from "./TrophyCaseFilterDialog";

interface Props {
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  filters: TrophyCaseListFilters;
  onReplaceFilters: (filters: TrophyCaseListFilters) => void;
}

function countActiveFilterGroups(filters: TrophyCaseListFilters): number {
  let count = 0;
  if (filters.favoritesFilter !== DEFAULT_TROPHY_CASE_FILTERS.favoritesFilter) {
    count += 1;
  }
  if (filters.sort !== DEFAULT_TROPHY_CASE_FILTERS.sort) {
    count += 1;
  }
  if (filters.speciesGroups.length > 0) {
    count += 1;
  }
  return count;
}

export default function TrophyCaseListHeader({
  searchQuery,
  onSearchQueryChange,
  filters,
  onReplaceFilters,
}: Props) {
  const theme = useTheme();
  const [dialogVisible, setDialogVisible] = useState(false);
  const activeFilterCount = useMemo(
    () => countActiveFilterGroups(filters),
    [filters],
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.toolbar}>
        <TextInput
          mode="outlined"
          dense
          placeholder="Search species..."
          value={searchQuery}
          onChangeText={onSearchQueryChange}
          style={styles.searchInput}
          outlineStyle={styles.searchOutline}
        />
        <View style={styles.filterButtonWrap}>
          <IconButton
            icon="filter-variant"
            accessibilityLabel="Filter trophy case"
            onPress={() => setDialogVisible(true)}
          />
          {activeFilterCount > 0 ? (
            <Badge size={18} style={styles.badge}>
              {activeFilterCount}
            </Badge>
          ) : null}
        </View>
      </View>
      <TrophyCaseFilterDialog
        visible={dialogVisible}
        filters={filters}
        onDismiss={() => setDialogVisible(false)}
        onApply={onReplaceFilters}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 8,
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  searchInput: {
    flex: 1,
    marginVertical: 0,
    height: 40,
  },
  searchOutline: {
    borderRadius: 5,
  },
  filterButtonWrap: {
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: 4,
    right: 4,
  },
});