import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import {
  Button,
  Chip,
  Dialog,
  Portal,
  RadioButton,
  SegmentedButtons,
  Text,
  useTheme,
} from "react-native-paper";
import { SPECIES_GROUPS } from "features/research/constants";
import {
  DEFAULT_TROPHY_CASE_FILTERS,
  TrophyCaseListFilters,
} from "../hooks/useFilteredTrophyCaseList";

interface Props {
  visible: boolean;
  filters: TrophyCaseListFilters;
  onDismiss: () => void;
  onApply: (filters: TrophyCaseListFilters) => void;
}

export default function TrophyCaseFilterDialog({
  visible,
  filters,
  onDismiss,
  onApply,
}: Props) {
  const theme = useTheme();
  const [draft, setDraft] = useState<TrophyCaseListFilters>(filters);

  useEffect(() => {
    if (visible) {
      setDraft(filters);
    }
  }, [visible, filters]);

  const handleReset = () => {
    setDraft({ ...DEFAULT_TROPHY_CASE_FILTERS });
  };

  const handleApply = () => {
    onApply(draft);
    onDismiss();
  };

  const toggleSpeciesGroup = (group: string) => {
    setDraft((prev) => {
      const isSelected = prev.speciesGroups.includes(group);
      const speciesGroups = isSelected
        ? prev.speciesGroups.filter((g) => g !== group)
        : [...prev.speciesGroups, group];
      return { ...prev, speciesGroups };
    });
  };

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>Filter trophy case</Dialog.Title>
        <Dialog.ScrollArea style={styles.scrollArea}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Text variant="titleMedium" style={styles.sectionLabel}>
              Species
            </Text>
            <SegmentedButtons
              value={draft.favoritesFilter}
              onValueChange={(value) =>
                setDraft((prev) => ({
                  ...prev,
                  favoritesFilter: value as TrophyCaseListFilters["favoritesFilter"],
                }))
              }
              buttons={[
                { value: "all", label: "All species" },
                { value: "favorites", label: "Favorites" },
              ]}
              theme={{
                colors: {
                  secondaryContainer: theme.colors.secondary,
                  onSecondaryContainer: theme.colors.onSecondary,
                },
              }}
              style={styles.segmentedButtons}
            />

            <Text variant="titleMedium" style={styles.sectionLabel}>
              Sort
            </Text>
            <RadioButton.Group
              onValueChange={(value) =>
                setDraft((prev) => ({
                  ...prev,
                  sort: value as TrophyCaseListFilters["sort"],
                }))
              }
              value={draft.sort}
            >
              <RadioButton.Item label="Largest personal best" value="pb_largest" />
              <RadioButton.Item label="Smallest personal best" value="pb_smallest" />
              <RadioButton.Item
                label="Most catches for species"
                value="catches_most"
              />
              <RadioButton.Item
                label="Fewest catches for species"
                value="catches_least"
              />
            </RadioButton.Group>

            <Text variant="titleMedium" style={styles.sectionLabel}>
              Species group
            </Text>
            <Text variant="bodySmall" style={styles.hint}>
              Leave unselected to show all groups.
            </Text>
            <View style={styles.chipRow}>
              {SPECIES_GROUPS.map((group) => {
                const selected = draft.speciesGroups.includes(group);
                return (
                  <Chip
                    key={group}
                    selected={selected}
                    showSelectedCheck
                    onPress={() => toggleSpeciesGroup(group)}
                    style={styles.chip}
                    compact
                    theme={{
                      colors: {
                        secondaryContainer: theme.colors.secondary,
                        onSecondaryContainer: theme.colors.onSecondary,
                      },
                    }}
                  >
                    {group}
                  </Chip>
                );
              })}
            </View>
          </ScrollView>
        </Dialog.ScrollArea>
        <Dialog.Actions>
          <Button onPress={handleReset}>Reset</Button>
          <Button onPress={handleApply}>Apply</Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  scrollArea: {
    maxHeight: 420,
    paddingHorizontal: 0,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  sectionLabel: {
    marginTop: 8,
    marginBottom: 8,
  },
  segmentedButtons: {
    marginBottom: 8,
  },
  hint: {
    marginBottom: 8,
    opacity: 0.7,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 4,
  },
  chip: {
    marginVertical: 0,
  },
});