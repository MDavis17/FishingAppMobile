import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import useSpeciesCatchHistory from "features/analysis/hooks/useSpeciesCatchHistory";
import {
  formatCatchDate,
  formatCatchLength,
} from "features/analysis/utils/catchHistoryUtils";
import React, { useEffect, useMemo } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { useTheme } from "react-native-paper";
import { RootStackParamList, SpeciesCatchHistory } from "types";
import SpeciesHistoryHeader, {
  SpeciesHistoryHeaderStats,
  speciesHistoryStatPlaceholder,
} from "./SpeciesHistoryHeader";

type SpeciesHistoryRoute = RouteProp<RootStackParamList, "SpeciesHistory">;

const PLACEHOLDER = speciesHistoryStatPlaceholder;

function placeholderStats(): SpeciesHistoryHeaderStats {
  return {
    totalCatches: PLACEHOLDER,
    personalBestLength: PLACEHOLDER,
    personalBestDate: PLACEHOLDER,
    targetSuccessRate: PLACEHOLDER,
    targetSuccessFraction: PLACEHOLDER,
    averageCatchSize: PLACEHOLDER,
  };
}

function buildHeaderStats(
  species: SpeciesHistoryRoute["params"]["species"],
  history: SpeciesCatchHistory | null,
  isLoading: boolean,
  error: string | null,
): SpeciesHistoryHeaderStats {
  const lengthUnit = species.lengthUnits ?? "in";

  if (isLoading || error) {
    return placeholderStats();
  }

  if (species.speciesId == null) {
    return {
      totalCatches: String(species.totalCaught),
      personalBestLength:
        species.personalBestLength != null
          ? formatCatchLength(species.personalBestLength, lengthUnit)
          : PLACEHOLDER,
      personalBestDate: PLACEHOLDER,
      targetSuccessRate: PLACEHOLDER,
      targetSuccessFraction: PLACEHOLDER,
      averageCatchSize: PLACEHOLDER,
    };
  }

  if (!history) {
    return placeholderStats();
  }

  let personalBestLength = PLACEHOLDER;
  let personalBestDate = PLACEHOLDER;
  if (history.personalBest) {
    personalBestLength = formatCatchLength(
      history.personalBest.length,
      lengthUnit,
    );
    personalBestDate = formatCatchDate(history.personalBest.dateTime);
  }

  let targetSuccessRate = PLACEHOLDER;
  let targetSuccessFraction = PLACEHOLDER;
  const targeted = history.targetedTripCount ?? 0;
  const success = history.targetSuccessCount ?? 0;
  if (targeted > 0) {
    targetSuccessRate = `${Math.round((success / targeted) * 100)}%`;
    targetSuccessFraction = `${success}/${targeted}`;
  }

  let averageCatchSize = PLACEHOLDER;
  if (history.averageCatchLength != null) {
    averageCatchSize = formatCatchLength(
      history.averageCatchLength,
      lengthUnit,
    );
  }

  return {
    totalCatches: String(history.totalCatches),
    personalBestLength,
    personalBestDate,
    targetSuccessRate,
    targetSuccessFraction,
    averageCatchSize,
  };
}

export default function SpeciesHistoryScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const route = useRoute<SpeciesHistoryRoute>();
  const species = route.params.species;

  useEffect(() => {
    navigation.setOptions({
      headerTitle: species.name,
    });
  }, [navigation, species.name]);

  const { history, isLoading, error } = useSpeciesCatchHistory(
    species.speciesId,
  );

  const headerStats = useMemo(
    () => buildHeaderStats(species, history, isLoading, error),
    [species, history, isLoading, error],
  );

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.contentContainer}
    >
      <SpeciesHistoryHeader species={species} stats={headerStats} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
});