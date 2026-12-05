import { parseISO } from "date-fns";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import SpeciesCatchClusterChart from "features/analysis/components/SpeciesCatchClusterChart";
import SpeciesCatchHistorySection from "features/analysis/components/SpeciesCatchHistorySection";
import SpeciesCatchMonthChart from "features/analysis/components/SpeciesCatchMonthChart";
import useSpeciesCatchHistory from "features/analysis/hooks/useSpeciesCatchHistory";
import {
  formatCatchDate,
  formatCatchLength,
} from "features/analysis/utils/catchHistoryUtils";
import { speciesImageUri } from "features/analysis/utils/imageUtils";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { SegmentedButtons, Text, useTheme } from "react-native-paper";
import { RootStackParamList, SpeciesCatchHistory } from "types";
import SpeciesHistoryHeader, {
  SpeciesHistoryHeaderStats,
  speciesHistoryStatPlaceholder,
} from "./SpeciesHistoryHeader";
import Card from "common/components/Card";

type SpeciesHistoryRoute = RouteProp<RootStackParamList, "SpeciesHistory">;

type CatchChartView = "month" | "cluster";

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

  const lengthUnit = species.lengthUnits ?? "in";
  const imageUri = species.image ? speciesImageUri(species.image) : "";
  const personalBestMonth = history?.personalBest?.dateTime
    ? parseISO(history.personalBest.dateTime).getMonth() + 1
    : null;

  const showHistoryBody = species.speciesId != null;
  const [chartView, setChartView] = useState<CatchChartView>("cluster");

  const historyBody = (() => {
    if (!showHistoryBody) {
      return null;
    }
    if (isLoading) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text variant="bodySmall" style={styles.statusText}>
            Loading catch history...
          </Text>
        </View>
      );
    }
    if (error) {
      return (
        <View style={styles.centered}>
          <Text variant="bodySmall" style={styles.statusText}>
            {error}
          </Text>
        </View>
      );
    }
    if (!history || history.totalCatches === 0) {
      return null;
    }
    const hasMonthlyChart = (history.monthlyCounts?.length ?? 0) > 0;
    const allCatches = history.catches ?? [];

    return (
      <>
        <Card style={styles.chartSection}>
          <SegmentedButtons
            value={chartView}
            onValueChange={(value) => setChartView(value as CatchChartView)}
            buttons={[
              { value: "cluster", label: "By catch" },
              { value: "month", label: "By month" },
            ]}
            theme={{
              colors: {
                secondaryContainer: theme.colors.secondary,
                onSecondaryContainer: theme.colors.onSecondary,
              },
            }}
            style={styles.chartToggle}
          />
          {chartView === "month" && hasMonthlyChart ? (
            <SpeciesCatchMonthChart
              monthlyCounts={history.monthlyCounts}
              personalBestMonth={personalBestMonth}
            />
          ) : null}
          {chartView === "cluster" ? (
            <SpeciesCatchClusterChart
              catches={allCatches}
              personalBestId={history.personalBest?.id ?? null}
              lengthUnit={lengthUnit}
            />
          ) : null}
        </Card>
        <SpeciesCatchHistorySection
          history={history}
          lengthUnit={lengthUnit}
          defaultSpeciesImageUri={imageUri}
        />
      </>
    );
  })();

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.contentContainer}
    >
      <SpeciesHistoryHeader species={species} stats={headerStats} />
      {historyBody}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  centered: {
    alignItems: "center",
    paddingVertical: 16,
    gap: 8,
  },
  statusText: {
    opacity: 0.7,
    textAlign: "center",
  },
  chartSection: {
    padding: 8,
    margin: 8,
    gap: 8,
  },
  chartToggle: {
    marginHorizontal: 0,
  },
});
