import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import SecondaryButton from "common/components/buttons/SecondaryButton";
import Card from "common/components/Card";
import useSpeciesCatchHistory from "features/analysis/hooks/useSpeciesCatchHistory";
import { catchHistoryStatsInput } from "features/analysis/utils/catchHistoryUtils";
import { navigateToSpeciesHistory } from "features/logbook/navigation/navigateToSpeciesHistory";
import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Text, useTheme } from "react-native-paper";
import { RootStackParamList, Species } from "types";
import SpeciesCatchStats from "./SpeciesCatchStats";

interface Props {
  species: Species;
}

export default function SpeciesCatchHistoryCard({ species }: Props) {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { history, isLoading, error } = useSpeciesCatchHistory(species.id);
  const lengthUnit = species.lengthUnits ?? "in";

  const statsProps = catchHistoryStatsInput(history, lengthUnit);

  const content = (() => {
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

    if (history?.totalCatches === 0) {
      return (
        <View style={styles.empty}>
          <Text variant="bodyMedium">You haven't caught this species yet.</Text>
        </View>
      );
    }

    return (
      <View style={styles.body}>
        <SpeciesCatchStats {...statsProps} />
        <SecondaryButton
          onPress={() => navigateToSpeciesHistory(navigation, species)}
        >
          View in logbook
        </SecondaryButton>
      </View>
    );
  })();

  return (
    <Card style={styles.card}>
      <Text variant="titleMedium" style={styles.headerTitle}>
        Catch History
      </Text>
      <View>{content}</View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 8,
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 12,
  },
  headerTitle: {
    marginBottom: 12,
  },
  centered: {
    alignItems: "center",
    paddingVertical: 8,
    gap: 8,
  },
  statusText: {
    opacity: 0.7,
    textAlign: "center",
  },
  empty: {
    paddingBottom: 8,
  },
  body: {
    gap: 12,
  },
});