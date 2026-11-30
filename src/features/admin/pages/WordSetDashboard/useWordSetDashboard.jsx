import { useFetcher } from "@/api/fetcher";
import { useCallback, useEffect, useState } from "react";

function useWordSetDashboard() {
  const { fetcher } = useFetcher();
  const [wordSetList, setWordSetList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchWordSets = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await fetcher({
        url: "/api/v1/admin/wordsets",
        method: "GET",
      });
      setWordSetList(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setErrorMsg(e?.message || "Không thể tải danh sách bộ từ vựng");
    } finally {
      setIsLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    fetchWordSets();
  }, [fetchWordSets]);

  return { wordSetList, setWordSetList, isLoading, errorMsg, refetch: fetchWordSets };
}

export default useWordSetDashboard;
