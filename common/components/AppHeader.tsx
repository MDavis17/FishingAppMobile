import React from "react";
import { StyleSheet, View } from "react-native";
import type { BottomTabHeaderProps } from "@react-navigation/bottom-tabs";
import { useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AppHeader({
  options,
  navigation,
}: BottomTabHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const tintColor = options.headerTintColor ?? theme.colors.onPrimary;
  const HeaderRight = options.headerRight;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.primary,
          paddingTop: insets.top,
        },
      ]}
    >
      <View style={styles.bar}>
        {HeaderRight ? (
          <View style={styles.actions}>
            <HeaderRight
              tintColor={tintColor}
              canGoBack={navigation.canGoBack()}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 10,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  bar: {
    minHeight: 44,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
});