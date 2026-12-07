import { MaterialCommunityIcons } from "@expo/vector-icons";
import Card from "common/components/Card";
import { useAuth } from "common/context/AuthContext";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { Alert, Image, Pressable, StyleSheet, View } from "react-native";
import { Text, useTheme } from "react-native-paper";

const AVATAR_SIZE = 64;

export default function UserInfoSection() {
  const theme = useTheme();
  const { user } = useAuth();
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);

  const pickProfileImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Photo access",
        "Allow photo library access to choose a profile picture.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setProfileImageUri(result.assets[0].uri);
    }
  };

  return (
    <Card style={styles.card}>
      <View style={styles.avatarWrapper}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: theme.colors.surfaceVariant },
          ]}
        >
          {profileImageUri ? (
            <Image
              source={{ uri: profileImageUri }}
              style={styles.avatarImage}
            />
          ) : (
            <MaterialCommunityIcons
              name="account"
              size={36}
              color={theme.colors.onSurfaceVariant}
            />
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Update profile photo"
          onPress={pickProfileImage}
          style={({ pressed }) => [
            styles.cameraBadge,
            {
              backgroundColor: theme.colors.primary,
              borderColor: theme.colors.surface,
            },
            pressed && styles.pressed,
          ]}
        >
          <MaterialCommunityIcons
            name="camera"
            size={14}
            color={theme.colors.onPrimary}
          />
        </Pressable>
      </View>

      <View style={styles.textBlock}>
        <Text variant="titleMedium" numberOfLines={1}>
          Your name
        </Text>
        <Text
          variant="bodyMedium"
          numberOfLines={1}
          style={{ color: theme.colors.onSurfaceVariant }}
        >
          {user?.email ?? ""}
        </Text>
      </View>

      <Text style={{ color: theme.colors.primary }}>Edit</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  avatarWrapper: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  cameraBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  textBlock: {
    flex: 1,
    gap: 2,
    minWidth: 0,
    paddingLeft: 12,
  },
  pressed: {
    opacity: 0.7,
  },
});
