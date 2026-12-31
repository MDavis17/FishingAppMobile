import { StyleSheet } from "react-native";

export const tripPlannerFormStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  mapContainer: {
    height: 260,
    width: "100%",
    marginBottom: 12,
    borderRadius: 5,
  },
  mapActionsContainer: {
    flexDirection: "row",
    alignSelf: "center",
    paddingVertical: 8,
    gap: 8,
  },
  mapActionButton: {
    flex: 1,
  },
  input: {
    marginVertical: 6,
    backgroundColor: "white",
  },
  errorInput: {
    borderColor: "red",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginBottom: 8,
  },
  buttonContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    marginBottom: 6,
  },
  forecastSection: {
    gap: 12,
    marginVertical: 12,
  },
  statusButtons: {
    marginBottom: 12,
  },
  tripTypeContainer: {
    marginBottom: 12,
    zIndex: 2,
  },
});