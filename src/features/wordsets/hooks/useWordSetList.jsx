import { useFetcher } from "@api/fetcher";
import useAppBase from "@hooks/useAppBase";
import { useCallback, useState } from "react";

function useWordSetList() {
  const { setLoading } = useAppBase();
  const { fetcher } = useFetcher();

  const [topicsOverview, setTopicsOverview] = useState({
    systemTopics: [],
    publicTopics: [],
    myTopics: [],
  });
  const [systemWordSetList, setSystemWordSetList] = useState([]);
  const [wordSetList, setWordSetList] = useState([]);
  const [pagination, setPagination] = useState({});

  const fetchTopicsOverview = useCallback(async () => {
    try {
      const res = await fetcher({
        url: "/api/v1/wordset-topics/overview",
        method: "GET",
      });
      if (res?.data) {
        setTopicsOverview({
          systemTopics: res.data.systemTopics || [],
          publicTopics: res.data.publicTopics || [],
          myTopics: res.data.myTopics || [],
        });
      }
    } catch {
      // Keep empty fallback
    }
  }, [fetcher]);

  const createWordSetTopic = useCallback(
    async ({ title, description, visibility }) => {
      const res = await fetcher({
        url: "/api/v1/wordset-topics",
        method: "POST",
        data: { title, description, visibility },
      });
      const created = res?.data;
      if (created) {
        setTopicsOverview((prev) => ({
          ...prev,
          myTopics: [created, ...prev.myTopics],
          publicTopics:
            created.visibility === "PUBLIC"
              ? [created, ...prev.publicTopics]
              : prev.publicTopics,
        }));
      }
      return created;
    },
    [fetcher]
  );

  const fetchSystemWordSets = useCallback(
    async (keyword = "") => {
      try {
        const res = await fetcher({
          url: "/api/v1/wordsets",
          method: "GET",
          params: {
            visibility: "PUBLIC",
            isSystem: "true",
            standaloneOnly: "true",
            keyword: keyword || undefined,
            size: 12,
            page: 0,
            sort: "createdAt,asc",
          },
        });
        setSystemWordSetList(res.data || []);
      } catch {
        setSystemWordSetList([]);
      }
    },
    [fetcher]
  );

  const fetchWordSets = useCallback(
    async (param) => {
      let params = {};

      if (param instanceof URLSearchParams) {
        params = {
          sort: param.get("sort"),
          keyword: param.get("keyword") || undefined,
          minRating: param.get("minRating") || undefined,
          level: param.get("level") || undefined,
          page: param.get("page") ? param.get("page") - 1 : 0,
        };
      } else {
        params = {
          sort: param?.sort,
          keyword: param?.keyword || undefined,
          minRating: param?.minRating || undefined,
          level: param?.level || undefined,
          page: param?.page ? param.page - 1 : 0,
        };
      }

      setLoading(true);
      try {
        const res = await fetcher({
          url: "/api/v1/wordsets",
          method: "GET",
          params: {
            visibility: "PUBLIC",
            isSystem: "false",
            standaloneOnly: "true",
            size: 9,
            page: 0,
            ...params,
          },
        });

        setWordSetList(res.data || []);
        setPagination(res.pagination || {});
      } finally {
        setLoading(false);
      }
    },
    [fetcher, setLoading]
  );

  return {
    topicsOverview,
    systemWordSetList,
    wordSetList,
    pagination,
    fetchTopicsOverview,
    createWordSetTopic,
    fetchSystemWordSets,
    fetchWordSets,
  };
}

export default useWordSetList;
