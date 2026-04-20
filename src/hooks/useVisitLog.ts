import { useDatabase } from "@/components/DatabaseProvider";

export function useVisitLog() {
  const {
    deviceUuid,
    stats,
    visits,
    loading,
    record,
    syncVisits,
    refreshStats,
    refreshVisits,
  } = useDatabase();
  return {
    deviceUuid,
    stats,
    visits,
    loading,
    record,
    syncVisits,
    refreshStats,
    refreshVisits,
  };
}
