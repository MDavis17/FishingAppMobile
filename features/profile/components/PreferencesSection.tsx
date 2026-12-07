import { MaterialCommunityIcons } from "@expo/vector-icons";
import Card from "common/components/Card";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text, useTheme } from "react-native-paper";
import { RootStackParamList } from "types";

type PreferenceRowConfig = {
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress?: () => void;
};

function PreferenceRow({
  label,
  icon,
  onPress,
  showSeparatorBelow,
}: PreferenceRowConfig & { showSeparatorBelow?: boolean }) {
  const theme = useTheme();

  const rowContent = (
  <>
    <View style={styles.rowInner}>
      <MaterialCommunityIcons
        name={icon}
        size={22}
        color={theme.colors.onSurface}
      />
      <Text
        variant="bodyLarge"
        style={[styles.label, { color: theme.colors.onSurface }]}
      >
        {label}
      </Text>
      <MaterialCommunityIcons
        name="chevron-right"
        size={24}
        color={theme.colors.onSurface}
      />
    </View>
    {showSeparatorBelow ? (
      <View
        style={[
          styles.separator,
          { backgroundColor: theme.colors.outlineVariant },
        ]}
      />
    ) : null}
  </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        {rowContent}
      </Pressable>
    );
  }

  return <View>{rowContent}</View>;
}

export default function PreferencesSection() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.section}>
      <Text variant="titleMedium">Preferences</Text>
      <Card style={styles.card}>
        <PreferenceRow
          label="Units"
          icon="ruler"
          showSeparatorBelow
        />
        <PreferenceRow
          label="Theme"
          icon="theme-light-dark"
          onPress={() => navigation.navigate("ThemeSettings")}
          showSeparatorBelow
        />
        <PreferenceRow label="Default location" icon="map-marker" />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  card: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  rowInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
  },
  label: {
    flex: 1,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 34,
  },
  pressed: {
    opacity: 0.7,
  },
});