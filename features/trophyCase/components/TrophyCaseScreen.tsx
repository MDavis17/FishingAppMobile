import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { Text } from "react-native-paper";
import PrimaryButton from "common/components/buttons/PrimaryButton";
import { TrophyCaseSpeciesItem } from "types";
import useFilteredTrophyCaseList, {
  DEFAULT_TROPHY_CASE_FILTERS,
  TrophyCaseListFilters,
} from "../hooks/useFilteredTrophyCaseList";
import useTrophyCase from "../hooks/useTrophyCase";
import TrophyCaseListHeader from "./TrophyCaseListHeader";
import TrophyCaseSpeciesListItem from "./TrophyCaseSpeciesListItem";
import TrophyCaseStatsRow from "./TrophyCaseStatsRow";

const SEARCH_DEBOUNCE_MS = 300;

export default function TrophyCaseScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filters, setFilters] = useState<TrophyCaseListFilters>(
    DEFAULT_TROPHY_CASE_FILTERS,
  );

  const { data, isInitialLoading, isRefreshing, error, refresh, retry } =
    useTrophyCase();

  useEffect(() => {
    const handle = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [searchQuery]);

  const filteredSpecies = useFilteredTrophyCaseList({
    species: data?.species ?? [],
    search: debouncedSearch,
    filters,
  });

  const hasAnySpecies = (data?.species.length ?? 0) > 0;
  const hasFilteredResults = filteredSpecies.length > 0;

  const renderEmpty = () => {
    if (!hasAnySpecies) {
      return (
        <View style={styles.emptyContainer}>
          <Text variant="bodyLarge" style={styles.emptyText}>
            No species yet. Log catches on your trips to fill your trophy case.
          </Text>
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <Text variant="bodyLarge" style={styles.emptyText}>
          No matching species.
        </Text>
      </View>
    );
  };

  if (isInitialLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error && !data) {
    return (
      <View style={styles.centered}>
        <Text variant="bodyLarge" style={styles.errorText}>
          {error}
        </Text>
        <PrimaryButton onPress={retry}>Try again</PrimaryButton>
      </View>
    );
  }

  const keyExtractor = (item: TrophyCaseSpeciesItem) =>
    item.speciesId != null ? String(item.speciesId) : item.name;

  return (
    <View style={styles.wrapper}>
      {data ? <TrophyCaseStatsRow stats={data.stats} /> : null}
      <TrophyCaseListHeader
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        filters={filters}
        onReplaceFilters={setFilters}
      />
      <View style={styles.listContainer}>
        <FlatList
          data={filteredSpecies}
          keyExtractor={keyExtractor}
          renderItem={({ item }) => <TrophyCaseSpeciesListItem item={item} />}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={refresh} />
          }
          contentContainerStyle={[
            styles.listContent,
            !hasFilteredResults && styles.listContentEmpty,
          ]}
          ListEmptyComponent={renderEmpty}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 16,
  },
  errorText: {
    textAlign: "center",
    opacity: 0.85,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 0,
  },
  listContent: {
    paddingBottom: 16,
    gap: 8,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingTop: 48,
  },
  emptyText: {
    textAlign: "center",
    opacity: 0.8,
  },
});