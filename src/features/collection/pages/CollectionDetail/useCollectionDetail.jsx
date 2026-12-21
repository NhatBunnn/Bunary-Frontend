import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useFetcher } from "@/api/fetcher";
import { useNotification } from "@/context/NotificationProvider";
import useStatus from "@/hooks/useStatus";
import {
  getCollectionItems,
  removeCollectionItem,
} from "@/features/collection/api/collectionApi";

function useCollectionDetail() {
  const { t: te } = useTranslation("error");
  const { setLoading, loading } = useStatus();
  const { showNotification } = useNotification();
  const { id } = useParams();
  const [items, setItems] = useState([]);
  const [collection, setCollection] = useState(null);
  const { fetcher } = useFetcher();

  const fetchApi = useCallback(async () => {
    setLoading(true);
    try {
      const [collectionRes, itemsRes] = await Promise.all([
        fetcher({
          url: `/api/v1/collections/${id}`,
          method: "POST",
        }),
        getCollectionItems(fetcher, id, { page: 0, size: 100 }),
      ]);
      setCollection(collectionRes?.data || null);
      setItems(Array.isArray(itemsRes?.data) ? itemsRes.data : []);
    } catch (e) {
      showNotification(te(e.errorCode) || "Không thể tải bộ sưu tập", "error");
    } finally {
      setLoading(false);
    }
  }, [fetcher, id, setLoading, showNotification, te]);

  useEffect(() => {
    fetchApi();
  }, [fetchApi]);

  const handleRemoveItem = useCallback(
    async (collectionItemId) => {
      try {
        await removeCollectionItem(fetcher, id, collectionItemId);
        setItems((prev) => prev.filter((item) => item.id !== collectionItemId));
        showNotification("Đã gỡ khỏi bộ sưu tập", "success");
      } catch (e) {
        showNotification(te(e.errorCode) || "Không thể gỡ mục này", "error");
      }
    },
    [fetcher, id, showNotification, te]
  );

  return { loading, items, collection, handleRemoveItem, refetch: fetchApi };
}

export default useCollectionDetail;
