import { format } from "date-fns";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Icon, IconButton, Menu, Text, useTheme } from "react-native-paper";
import { Trip, TripType } from "types";
import TripStatusChip from "./TripStatusChip";
import { TRIP_TYPE_ICONS } from "../constants";

interface Props {
  status: Trip["status"];
  title: string;
  generalLocationName?: string | null;
  date: string;
  tripType: TripType;
  onEdit: () => void;
  onDelete: () => void;
}

export default function TripDetailHeader({
  status,
  title,
  generalLocationName,
  date,
  tripType,
  onEdit,
  onDelete,
}: Props) {
  const theme = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const tripDate = new Date(date);
  const formattedDate = format(tripDate, "MMM d, yyyy");
  const formattedStartTime = format(tripDate, "h:mm aaa");

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.statusContainer}>
        <View style={styles.topRow}>
          <TripStatusChip status={status} />
          <Menu
            visible={menuOpen}
            onDismiss={() => setMenuOpen(false)}
            anchor={
              <IconButton
                icon="dots-vertical"
                accessibilityLabel="Trip options"
                onPress={() => setMenuOpen(true)}
              />
            }
          >
            <Menu.Item
              onPress={() => {
                setMenuOpen(false);
                onEdit();
              }}
              title="Edit trip"
              leadingIcon="pencil-outline"
            />
            <Menu.Item
              onPress={() => {
                setMenuOpen(false);
                onDelete();
              }}
              title="Delete trip"
              leadingIcon="trash-can-outline"
            />
          </Menu>
        </View>
        <Text variant="titleLarge" style={styles.title}>
          {title}
        </Text>
        {generalLocationName ? (
          <View style={styles.metaItem}>
            <Icon source="map-marker" size={20} />
            <Text variant="bodyMedium">{generalLocationName}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.subHeaderContainer}>
        <View style={styles.metaItem}>
          <Icon source="calendar" size={24} />
          <Text variant="bodyMedium">{formattedDate}</Text>
        </View>
        <View style={styles.metaItem}>
          <Icon source="clock" size={24} />
          <Text variant="bodyMedium">{formattedStartTime}</Text>
        </View>
        <View style={styles.metaItem}>
          <Icon source={TRIP_TYPE_ICONS[tripType as TripType]} size={24} />
          <Text variant="bodyMedium">{tripType}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 16 },
  statusContainer: {
    flex: 1,
    gap: 8,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  subHeaderContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "space-between",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: { fontWeight: "bold" },
});