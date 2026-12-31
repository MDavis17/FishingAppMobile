import { useHeaderHeight } from "@react-navigation/elements";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import AddCatchDialog from "features/catchLog/components/AddCatchDialog";
import useCatchList from "features/catchLog/hooks/useCatchList";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useTheme } from "react-native-paper";
import { RootStackParamList, Trip } from "types";
import { useTripContext } from "./TripContext";
import PrimaryButton from "common/components/buttons/PrimaryButton";
import TripDetailHeader from "./TripDetailHeader";
import TripLocationCard from "./TripLocationCard";
import TripCatchSummary from "./TripCatchSummary";
import TripNotesCard from "./TripNotesCard";
import TripConditionsCard from "./TripConditionsCard";
import TripSolunarCard from "./TripSolunarCard";
import TripTidesCard from "./TripTidesCard";
import useTripConditions from "features/tripPlanner/hooks/useTripConditions";
import { notifySavedLocationChange } from "features/tripPlanner/savedLocationSync";

type TripDetailRouteProp = RouteProp<RootStackParamList, "TripDetail">;

export default function TripDetail() {
  const theme = useTheme();
  const headerHeight = useHeaderHeight();
  const { setTrip } = useTripContext();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList, "TripDetail">>();
  const route = useRoute<TripDetailRouteProp>();
  const { trip, deleteTrip, markTripComplete } = route.params;

  const handleTripUpdated = useCallback(
    (updatedTrip: Trip) => {
      navigation.setParams({ trip: updatedTrip });
    },
    [navigation],
  );

  const handleSavedStatusChange = useCallback(
    (savedLocationId: number | null) => {
      navigation.setParams({
        trip: { ...trip, savedLocationId },
      });
      notifySavedLocationChange({
        tripId: trip.id,
        savedLocationId,
        coordinates: trip.location.coordinates,
      });
    },
    [navigation, trip],
  );
  const { date, location, status } = trip;
  const [addCatchVisible, setAddCatchVisible] = useState(false);
  const { isLoading, catchList, addNewCatch } = useCatchList(trip.id);
  const {
    conditions,
    status: conditionsStatus,
    tides,
    tidesStatus,
    solunar,
    solunarStatus,
  } = useTripConditions(location, date);
  const scrollRef = useRef<ScrollView>(null);
  const notesFocusedRef = useRef(false);

  useEffect(() => {
    setTrip(trip);
  }, [setTrip, trip]);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const subscription = Keyboard.addListener(showEvent, () => {
      if (notesFocusedRef.current) {
        scrollRef.current?.scrollToEnd({ animated: true });
      }
    });
    return () => subscription.remove();
  }, []);

  const handleCompleteTrip = () => {
    markTripComplete();
    navigation.setParams({
      trip: { ...trip, status: "Completed" },
    });
  };

  const confirmDeleteTrip = useCallback(() => {
    Alert.alert("Delete Trip", "Are you sure you want to delete this trip?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteTrip();
        },
      },
    ]);
  }, [deleteTrip]);

  const handleEditTrip = useCallback(() => {
    navigation.navigate("EditTrip", {
      trip,
      onTripUpdated: handleTripUpdated,
    });
  }, [navigation, trip, handleTripUpdated]);

  const handleNotesFocus = () => {
    notesFocusedRef.current = true;
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
  };

  const handleNotesBlur = () => {
    notesFocusedRef.current = false;
  };

  return (
    <KeyboardAvoidingView
      style={styles.outerContainer}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets
      >
        <TripDetailHeader
          status={status}
          title={location.name}
          generalLocationName={location.generalLocationName}
          date={date}
          tripType={trip.tripType}
          onEdit={handleEditTrip}
          onDelete={confirmDeleteTrip}
        />
        <View
          style={[
            styles.container,
            { backgroundColor: theme.colors.background },
          ]}
        >
          <TripLocationCard
            location={location}
            tripType={trip.tripType}
            tripId={trip.id}
            initialSavedLocationId={trip.savedLocationId}
            onSavedStatusChange={handleSavedStatusChange}
          />
          <TripConditionsCard
            conditions={conditions}
            status={conditionsStatus}
          />
          <TripTidesCard
            tides={tides}
            tidesStatus={tidesStatus}
            isLoading={conditionsStatus === "loading"}
            tripDateIso={date}
          />
          <TripSolunarCard
            solunar={solunar}
            solunarStatus={solunarStatus}
            isLoading={conditionsStatus === "loading"}
            tripDateIso={date}
          />
          <TripCatchSummary
            catchList={catchList}
            isLoading={isLoading}
            onAddCatchPress={() => setAddCatchVisible(true)}
          />
          <TripNotesCard
            tripId={trip.id}
            initialNotes={trip.notes}
            onFocus={handleNotesFocus}
            onBlur={handleNotesBlur}
          />
          {status === "Planned" && (
            <View style={styles.footerContainer}>
              <PrimaryButton onPress={handleCompleteTrip}>
                Mark Trip Complete
              </PrimaryButton>
            </View>
          )}
        </View>
        <AddCatchDialog
          visible={addCatchVisible}
          onDismiss={() => setAddCatchVisible(false)}
          addNewCatch={addNewCatch}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  outerContainer: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  container: { flex: 4, padding: 16, gap: 8 },
  footerContainer: {
    marginTop: 20,
    marginBottom: 10,
  },
});
