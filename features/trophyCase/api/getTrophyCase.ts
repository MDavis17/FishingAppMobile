import { authenticatedFetch } from "common/api/request";

export const getTrophyCase = async () => {
  return await authenticatedFetch("trophy-case/");
};