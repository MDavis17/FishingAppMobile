import Card from "common/components/Card";
import { TripConditionsStatus } from "features/tripPlanner/hooks/useTripConditions";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Text, useTheme } from "react-native-paper";
import { TripConditions } from "common/api/getTripConditions";
import TripConditionsMetrics from "features/tripPlanner/components/TripConditionsMetrics";
import ConditionChip from "features/tripPlanner/components/ConditionChip";

interface Props {
  conditions: TripConditions | null;
  status: TripConditionsStatus;
  notice?: string;
}

export default function TripConditionsCard({
  conditions,
  status,
  notice,
}: Props) {
  const theme = useTheme();

  const showChip =
    !notice &&
    ((status === "ready" && conditions !== null) || status === "tooFar");

  return (
    <Card style={styles.card}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text variant="titleMedium" style={styles.title}>
            Conditions
          </Text>
          {showChip && (
            <ConditionChip
              source={status === "tooFar" ? "forecast" : conditions!.source}
            />
          )}
        </View>
        {notice && (
          <Text variant="bodySmall" style={styles.message}>
            {notice}
          </Text>
        )}
        {!notice && status === "loading" && (
          <View style={styles.centered}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
          </View>
        )}

        {!notice && status === "tooFar" && (
          <Text variant="bodySmall" style={styles.message}>
            Forecast is available within a week of the trip.
          </Text>
        )}

        {!notice && status === "error" && (
          <Text variant="bodySmall" style={styles.message}>
            Couldn't load conditions.
          </Text>
        )}

        {!notice && status === "ready" && conditions && (
          <TripConditionsMetrics conditions={conditions} />
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontWeight: "bold" },
  card: { flex: 1 },
  centered: { paddingVertical: 12, alignItems: "center" },
  message: { textAlign: "center", opacity: 0.8 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
});
