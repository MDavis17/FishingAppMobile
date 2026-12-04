import Card from "common/components/Card";
import {
  formatCatchDate,
  formatCatchLength,
} from "features/analysis/utils/catchHistoryUtils";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { SpeciesCatchHistoryItem } from "types";

interface Props {
  totalCatches: number;
  personalBest: SpeciesCatchHistoryItem | null;
  mostRecentCatch: SpeciesCatchHistoryItem | null;
  lengthUnit: string;
}

interface StatConfig {
  label: string;
  primary: string;
  secondary?: string;
}

function statFromCatch(
  label: string,
  catchItem: SpeciesCatchHistoryItem | null,
  lengthUnit: string,
): StatConfig {
  return {
    label,
    primary: formatCatchLength(catchItem?.length, lengthUnit),
    secondary: catchItem ? formatCatchDate(catchItem.dateTime) : "—",
  };
}

export default function SpeciesCatchStats({
  totalCatches,
  personalBest,
  mostRecentCatch,
  lengthUnit,
}: Props) {
  const stats: StatConfig[] = [
    {
      label: "Total Caught",
      primary: String(totalCatches),
    },
    statFromCatch("Personal Best", personalBest, lengthUnit),
    statFromCatch("Most Recent", mostRecentCatch, lengthUnit),
  ];

  return (
    <View style={styles.row}>
      {stats.map((stat) => (
        <Card key={stat.label} style={styles.statContainer}>
          <Text style={styles.title}>{stat.label}</Text>
          <Text style={styles.value}>{stat.primary}</Text>
          {stat.secondary != null ? (
            <Text style={styles.secondary}>{stat.secondary}</Text>
          ) : null}
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 6,
  },
  statContainer: {
    flex: 1,
    minWidth: 0,
    gap: 2,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  value: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  secondary: {
    fontSize: 10,
    opacity: 0.65,
    textAlign: "center",
  },
});
