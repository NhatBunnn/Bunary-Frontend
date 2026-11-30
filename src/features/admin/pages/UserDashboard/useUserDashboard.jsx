import { useFetcher } from "@/api/fetcher";
import useAppBase from "@/hooks/useAppBase";
import { useCallback, useEffect, useState } from "react";

function useUserDashboard(initialSort = "id,desc") {
  const { te, showNotification } = useAppBase();
  const { fetcher } = useFetcher();

  const [userList, setUserList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const response = await fetcher({
        url: `/api/v1/admin/users`,
        method: "GET",
        params: {
          page: 0,
          size: 50,
          sort: initialSort,
        },
      });
      const list = Array.isArray(response?.data)
        ? response.data
        : response?.data?.content || [];
      setUserList(list);
    } catch (e) {
      const msg = te(e?.errorCode) || e?.message || "Không thể tải danh sách người dùng";
      setErrorMsg(msg);
      showNotification(msg, "error");
    } finally {
      setIsLoading(false);
    }
  }, [fetcher, initialSort, showNotification, te]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return { userList, setUserList, isLoading, errorMsg, refetch: fetchUsers };
}

export default useUserDashboard;
