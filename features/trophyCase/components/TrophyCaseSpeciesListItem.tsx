import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { formatCatchLength } from "features/analysis/utils/catchHistoryUtils";
import { speciesImageUri } from "features/analysis/utils/imageUtils";
import Card from "common/components/Card";
import React from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { Chip, Text, useTheme } from "react-native-paper";
import { RootStackParamList, TrophyCaseSpeciesItem } from "types";

interface Props {
  item: TrophyCaseSpeciesItem;
}

type LogbookNavigation = NativeStackNavigationProp<
  RootStackParamList,
  "Logbook"
>;

export default function TrophyCaseSpeciesListItem({ item }: Props) {
  const navigation = useNavigation<LogbookNavigation>();
  const theme = useTheme();
  const imageUri = item.image ? speciesImageUri(item.image) : null;
  const lengthUnit = item.lengthUnits ?? "in";

  const content = (
    <Card style={styles.card}>
      <View style={styles.thumbnailContainer}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.thumbnail} />
        ) : (
          <View
            style={[
              styles.thumbnailPlaceholder,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          />
        )}
      </View>
      <View style={styles.meta}>
        <Text
          variant="titleMedium"
          numberOfLines={2}
          style={{ color: theme.colors.onSurface, fontWeight: "700" }}
        >
          {item.name}
        </Text>
        <Chip
          compact
          style={[
            styles.catchChip,
            { backgroundColor: theme.colors.surfaceVariant },
          ]}
          textStyle={{ color: theme.colors.onSurfaceVariant, fontSize: 11 }}
        >
          {item.totalCaught} {item.totalCaught === 1 ? "Catch" : "Catches"}
        </Chip>
      </View>
      <View
        style={[
          styles.divider,
          { backgroundColor: theme.colors.outlineVariant },
        ]}
      />
      <View style={styles.pbSection}>
        <View style={styles.pbRow}>
          <MaterialCommunityIcons
            name="trophy"
            size={18}
            color={theme.colors.primary}
          />
          <Text variant="titleMedium" style={styles.pbLength}>
            {formatCatchLength(item.personalBestLength, lengthUnit)}
          </Text>
        </View>
      </View>
      <MaterialCommunityIcons
        name="chevron-right"
        size={26}
        color={theme.colors.onSurface}
      />
    </Card>
  );

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      onPress={() =>
        navigation.navigate("SpeciesHistory", { species: item })
      }
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  pressed: {
    opacity: 0.85,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 10,
    gap: 8,
  },
  thumbnailContainer: {
    width: 80,
    height: 40,
    borderRadius: 6,
    overflow: "hidden",
  },
  thumbnail: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  thumbnailPlaceholder: {
    width: "100%",
    height: "100%",
  },
  meta: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  catchChip: {
    alignSelf: "flex-start",
    marginTop: 4,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    alignSelf: "stretch",
    marginVertical: 4,
  },
  pbSection: {
    alignItems: "center",
    minWidth: 72,
    gap: 2,
  },
  pbRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pbLength: {
    fontWeight: "700",
  },
});
