import { useQuery } from "@apollo/client/react";
import { GET_SMOKES } from "../queries/smoke";
import { GET_WALKS } from "../queries/walk";
import { SmokeEntry, WalkEntry } from "../utils/stats";

/** Days of history loaded by the screens (today included). */
export const HISTORY_DAYS = 28;

export const useSmokes = () => {
  const query = useQuery<{ getAllSmoke: SmokeEntry[] }>(GET_SMOKES, {
    variables: { days: HISTORY_DAYS },
    notifyOnNetworkStatusChange: true,
  });
  return { ...query, entries: query.data?.getAllSmoke ?? [] };
};

export const useWalks = () => {
  const query = useQuery<{ getAllWalk: WalkEntry[] }>(GET_WALKS, {
    variables: { days: HISTORY_DAYS },
    notifyOnNetworkStatusChange: true,
  });
  return { ...query, entries: query.data?.getAllWalk ?? [] };
};

/** Refetch both histories after a mutation. */
export const STAT_QUERIES = [
  { query: GET_SMOKES, variables: { days: HISTORY_DAYS } },
  { query: GET_WALKS, variables: { days: HISTORY_DAYS } },
];
