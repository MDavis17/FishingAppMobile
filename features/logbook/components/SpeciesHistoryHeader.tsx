import { MaterialCommunityIcons } from "@expo/vector-icons";
import Card from "common/components/Card";
import { speciesImageUri } from "features/analysis/utils/imageUtils";
import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { Chip, Text, useTheme } from "react-native-paper";
import { TrophyCaseSpeciesItem } from "types";

export interface SpeciesHistoryHeaderStats {
  totalCatches: string;
  personalBestLength: string;
  personalBestDate: string;
  targetSuccessRate: string;
  targetSuccessFraction: string;
  averageCatchSize: string;
}

interface Props {
  species: TrophyCaseSpeciesItem;
  stats: SpeciesHistoryHeaderStats;
}

interface StatItem {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
  subValue?: string;
}

const PLACEHOLDER = "—";

export default function SpeciesHistoryHeader({ species, stats }: Props) {
  const theme = useTheme();
  const imagePath = species.image ?? "";
  const imageUri = imagePath ? speciesImageUri(imagePath) : "";

  const statItems: StatItem[] = [
    {
      icon: "fish",
      label: "Total Catches",
      value: stats.totalCatches,
    },
    {
      icon: "trophy",
      label: "Personal Best",
      value: stats.personalBestLength,
      subValue:
        stats.personalBestDate !== PLACEHOLDER
          ? stats.personalBestDate
          : undefined,
    },
    {
      icon: "bullseye-arrow",
      label: "Target Success",
      value: stats.targetSuccessRate,
      subValue:
        stats.targetSuccessFraction !== PLACEHOLDER
          ? stats.targetSuccessFraction
          : undefined,
    },
    {
      icon: "ruler",
      label: "Avg Catch Size",
      value: stats.averageCatchSize,
    },
  ];

  return (
    <View>
      <View
        style={[styles.container, { backgroundColor: theme.colors.surface }]}
      >
        <View style={styles.topRow}>
          <View style={styles.identity}>
            <Text
              variant="headlineMedium"
              style={[styles.speciesName, { color: theme.colors.onSurface }]}
              numberOfLines={2}
            >
              {species.name}
            </Text>
            {species.scientificName ? (
              <Text
                style={[
                  styles.scientificName,
                  { color: theme.colors.onSurface },
                ]}
                numberOfLines={1}
              >
                {species.scientificName}
              </Text>
            ) : null}
            {species.group ? (
              <Chip
                compact
                style={[
                  styles.groupChip,
                  { backgroundColor: theme.colors.surfaceVariant },
                ]}
              >
                {species.group}
              </Chip>
            ) : null}
          </View>
          {imageUri ? (
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: imageUri }}
                style={styles.image}
                resizeMode="contain"
              />
            </View>
          ) : null}
        </View>
      </View>
      <View style={styles.statsRow}>
        {statItems.map((stat) => (
          <Card key={stat.label} style={styles.statCard}>
            <MaterialCommunityIcons
              name={stat.icon}
              size={22}
              color={theme.colors.primary}
            />
            <Text
              variant="titleMedium"
              style={[styles.statValue, { color: theme.colors.onSurface }]}
              numberOfLines={2}
            >
              {stat.value}
            </Text>
            {stat.subValue ? (
              <Text
                style={[
                  styles.statSubValue,
                  { color: theme.colors.onSurfaceVariant },
                ]}
                numberOfLines={2}
              >
                {stat.subValue}
              </Text>
            ) : null}
            <Text
              variant="labelSmall"
              style={[
                styles.statLabel,
                { color: theme.colors.onSurfaceVariant },
              ]}
              numberOfLines={2}
            >
              {stat.label}
            </Text>
          </Card>
        ))}
      </View>
    </View>
  );
}

export { PLACEHOLDER as speciesHistoryStatPlaceholder };

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  identity: {
    flex: 1,
    gap: 6,
  },
  speciesName: {
    fontWeight: "700",
    fontSize: 28,
    lineHeight: 32,
  },
  scientificName: {
    fontSize: 14,
    fontStyle: "italic",
    opacity: 0.55,
  },
  groupChip: {
    alignSelf: "flex-start",
    marginTop: 4,
  },
  imageContainer: {
    width: 125,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 8,
  },
  image: {
    width: 150,
    height: 110,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "stretch",
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  statValue: {
    fontWeight: "700",
    textAlign: "center",
  },
  statSubValue: {
    fontSize: 12,
    textAlign: "center",
  },
  statLabel: {
    textAlign: "center",
    fontSize: 10,
    lineHeight: 12,
  },
});
