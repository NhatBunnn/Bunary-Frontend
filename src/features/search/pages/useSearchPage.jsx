import { useCallback, useState } from "react";
import { useFetcher } from "@/api/fetcher";
import useAppBase from "@/hooks/useAppBase";

function useSearchPage() {
  const { fetcher } = useFetcher();
  const { te, showNotification } = useAppBase();

  const [wordSetList, setWordSetList] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    totalElements: 0,
  });
  const [userList, setUserList] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loadingWordSets, setLoadingWordSets] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const fetchSearchResults = useCallback(
    async (searchParams) => {
      const keyword = (
        searchParams.get("keyword") ||
        searchParams.get("query") ||
        searchParams.get("q") ||
        ""
      ).trim();

      const pageParam = Number(searchParams.get("page"));
      const page = pageParam > 0 ? pageParam - 1 : 0;

      const wordSetParams = {
        visibility: "PUBLIC",
        size: 9,
        page,
        sort: searchParams.get("sort") || undefined,
        keyword: keyword || undefined,
        minRating: searchParams.get("minRating") || undefined,
        level: searchParams.get("level") || undefined,
      };

      setLoadingWordSets(true);
      if (keyword) {
        setLoadingUsers(true);
      } else {
        setUserList([]);
        setTotalUsers(0);
      }

      const wordSetPromise = fetcher({
        url: "/api/v1/wordsets",
        method: "GET",
        params: wordSetParams,
      })
        .then((res) => {
          setWordSetList(res?.data || []);
          setPagination(
            res?.pagination || {
              currentPage: 0,
              totalPages: 0,
              totalElements: (res?.data || []).length,
            }
          );
        })
        .catch((e) => {
          showNotification(te(e.errorCode) || e.message, "error");
          setWordSetList([]);
        })
        .finally(() => {
          setLoadingWordSets(false);
        });

      const userPromise = keyword
        ? fetcher({
            url: "/api/v1/search",
            method: "GET",
            params: { keyword },
          })
            .then((res) => {
              setUserList(res?.data?.users || []);
              setTotalUsers(res?.data?.totalUsers || 0);
            })
            .catch(() => {
              setUserList([]);
              setTotalUsers(0);
            })
            .finally(() => {
              setLoadingUsers(false);
            })
        : Promise.resolve();

      await Promise.all([wordSetPromise, userPromise]);
    },
    [fetcher, showNotification, te]
  );

  return {
    wordSetList,
    pagination,
    userList,
    totalUsers,
    loadingWordSets,
    loadingUsers,
    fetchSearchResults,
  };
}

export default useSearchPage;
