import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme } from "react-native-paper";
import { RootStackParamList } from "types";

interface Props {
  tintColor?: string;
}

export default function DashboardProfileHeaderButton({ tintColor }: Props) {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const color = tintColor ?? theme.colors.onPrimary;

  return (
    <Pressable
      onPress={() => navigation.navigate("Profile")}
      accessibilityRole="button"
      accessibilityLabel="Profile"
      style={({ pressed }) => [
        styles.button,
        pressed && styles.buttonPressed,
      ]}
    >
      <MaterialCommunityIcons name="account-circle" size={24} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  buttonPressed: {
    opacity: 0.7,
  },
});