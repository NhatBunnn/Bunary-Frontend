import { useFetcher } from "@api/fetcher";
import { useUser } from "@context/UserProvider/UserProvider";
import useAppBase from "@hooks/useAppBase";
import { useEffect, useState } from "react";

function useUserList() {
  const { setLoading, loading } = useAppBase();
  const { fetcher } = useFetcher();
  const [userList, setUserList] = useState([]);
  const { user, loading: userLoading } = useUser();

  useEffect(() => {
    if (userLoading || !user?.id) return;

    let mounted = true;
    const fetchSuggestions = async () => {
      setLoading(true);
      try {
        const response = await fetcher({
          url: "/api/v1/users/suggestions",
          method: "GET",
          params: {
            pageSize: 12,
          },
        });
        if (mounted && Array.isArray(response?.data)) {
          setUserList(
            response.data.filter((u) => u.friendshipStatus !== "ACCEPTED")
          );
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchSuggestions();
    return () => {
      mounted = false;
    };
  }, [userLoading, user?.id, fetcher, setLoading]);

  const removeSuggestion = (userId) => {
    setUserList((prev) => prev.filter((u) => u.id !== userId));
  };

  return { userList, loading, user, removeSuggestion };
}

export default useUserList;
