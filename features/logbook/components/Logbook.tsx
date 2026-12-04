import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text, useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Card from "common/components/Card";
import { RootStackParamList } from "types";

export default function Logbook() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.wrapper}>
      <View style={styles.content}>
        <Pressable
          onPress={() => navigation.navigate("TrophyCase")}
          accessibilityRole="button"
          style={({ pressed }) => pressed && styles.cardPressed}
        >
          <Card style={styles.entryCard}>
            <View
              style={[
                styles.entryIconWrap,
                { backgroundColor: theme.colors.primaryContainer },
              ]}
            >
              <MaterialCommunityIcons
                name="trophy"
                size={28}
                color={theme.colors.primary}
              />
            </View>
            <View style={styles.entryText}>
              <Text variant="titleMedium" style={{ fontWeight: "700" }}>
                Trophy Case
              </Text>
              <Text
                variant="bodyMedium"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                Your best catches by species
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={26}
              color={theme.colors.onSurface}
            />
          </Card>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  cardPressed: {
    opacity: 0.9,
  },
  entryCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  entryIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  entryText: {
    flex: 1,
    gap: 4,
  },
});