import Card from "common/components/Card";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Text, useTheme } from "react-native-paper";
import { TrophyCaseStats } from "types";

interface Props {
  stats: TrophyCaseStats;
}

interface StatCardConfig {
  key: string;
  label: string;
  value: number;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}

export default function TrophyCaseStatsRow({ stats }: Props) {
  const theme = useTheme();

  const cards: StatCardConfig[] = [
    {
      key: "species",
      label: "Species Caught",
      value: stats.speciesCaught,
      icon: "fish",
    },
    {
      key: "pbYear",
      label: "PBs This Year",
      value: stats.personalBestsThisYear,
      icon: "trophy",
    },
    {
      key: "catches",
      label: "Total Catches",
      value: stats.totalCatches,
      icon: "hook",
    },
    {
      key: "trips",
      label: "Fishing Trips",
      value: stats.tripsCompleted,
      icon: "calendar-check",
    },
  ];

  return (
    <View style={styles.row}>
      {cards.map((card) => (
        <Card key={card.key} style={styles.statCard}>
          <MaterialCommunityIcons
            name={card.icon}
            size={24}
            color={theme.colors.primary}
          />
          <Text
            variant="titleMedium"
            style={[styles.value, { color: theme.colors.onSurface }]}
          >
            {card.value}
          </Text>
          <Text
            variant="labelSmall"
            style={[styles.label, { color: theme.colors.onSurfaceVariant }]}
            numberOfLines={2}
          >
            {card.label}
          </Text>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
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
  value: {
    fontWeight: "700",
  },
  label: {
    textAlign: "center",
    fontSize: 10,
    lineHeight: 12,
  },
});
