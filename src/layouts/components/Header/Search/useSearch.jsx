import { useFetcher } from "@api/fetcher";
import useAppBase from "@hooks/useAppBase";
import useDebounce from "@hooks/useDebounce";
import { useEffect, useState } from "react";

function useSearch() {
  const { loading, setLoading, te, showNotification } = useAppBase();

  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebounce(keyword, 350);

  const [totalResult, setTotalResult] = useState({
    totalWordSet: 0,
    totalUser: 0,
  });
  const [wordsets, setWordSets] = useState([]);
  const [users, setUsers] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  const { fetcher } = useFetcher();

  useEffect(() => {
    const trimmed = debouncedKeyword.trim();
    if (!trimmed) {
      setWordSets([]);
      setUsers([]);
      setTotalResult({ totalWordSet: 0, totalUser: 0 });
      setHasSearched(false);
      return;
    }

    let cancelled = false;
    const fetchResults = async () => {
      try {
        setLoading(true);
        const response = await fetcher({
          url: `/api/v1/search`,
          method: "GET",
          params: { keyword: trimmed },
        });
        if (cancelled) return;
        setWordSets(response?.data?.wordSets || []);
        setUsers(response?.data?.users || []);
        setTotalResult({
          totalWordSet: response?.data?.totalWordSets || 0,
          totalUser: response?.data?.totalUsers || 0,
        });
        setHasSearched(true);
      } catch (e) {
        if (!cancelled) {
          showNotification(te(e.errorCode) || e.message, "error");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchResults();
    return () => {
      cancelled = true;
    };
  }, [debouncedKeyword]);

  const clearSearch = () => {
    setKeyword("");
    setWordSets([]);
    setUsers([]);
    setTotalResult({ totalWordSet: 0, totalUser: 0 });
    setHasSearched(false);
  };

  return {
    keyword,
    setKeyword,
    debouncedKeyword,
    wordsets,
    users,
    totalResult,
    loading,
    hasSearched,
    clearSearch,
  };
}

export default useSearch;
