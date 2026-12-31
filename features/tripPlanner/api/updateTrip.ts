import { RequestMethod } from "common/api/types";
import { authenticatedFetch } from "../../../common/api/request";
import { Location, TripType } from "types";

export type UpdateTripPayload = {
  date: string;
  location: Location;
  status: "Planned" | "Completed";
  tripType: TripType;
  targetSpecies?: { id: number; name: string }[];
};

export const updateTrip = async (
  tripId: number,
  payload: UpdateTripPayload,
) => {
  return await authenticatedFetch(`trips/${tripId}`, {
    method: RequestMethod.PUT,
    body: JSON.stringify(payload),
  });
};