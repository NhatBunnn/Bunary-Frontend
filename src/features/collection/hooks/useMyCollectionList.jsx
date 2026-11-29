import { useFetcher } from "@api/fetcher";
import useAppBase from "@hooks/useAppBase";
import { useCallback, useEffect, useState } from "react";

function useMyCollectionList() {
  const { loading, setLoading } = useAppBase();
  const { fetcher } = useFetcher();

  const [myCollectionList, setMyCollectionList] = useState([]);

  const fetchCollections = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetcher({
        url: "/api/v1/collections/me",
        method: "GET",
        params: {
          page: 0,
          size: 50,
          sort: "id,asc",
        },
      });

      setMyCollectionList(response.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [fetcher, setLoading]);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  return { loading, myCollectionList, setMyCollectionList, fetchCollections };
}

export default useMyCollectionList;
