import { useCallback, useState } from "react";
import { useFetcher } from "@/api/fetcher";
import { useNotification } from "@/context/NotificationProvider";
import useStatus from "@/hooks/useStatus";
import { useTranslation } from "react-i18next";
import {
  addCollectionItem,
  getCollectionMembership,
  removeCollectionItemByTarget,
} from "@/features/collection/api/collectionApi";

function useAddToCollection() {
  const { t: ts } = useTranslation("success");
  const { t: te } = useTranslation("error");
  const { setLoading, loading } = useStatus();
  const { showNotification } = useNotification();
  const { fetcher } = useFetcher();
  const [memberCollectionIds, setMemberCollectionIds] = useState([]);

  const loadMembership = useCallback(
    async (itemType, itemId) => {
      if (!itemType || !itemId) {
        setMemberCollectionIds([]);
        return;
      }
      try {
        const res = await getCollectionMembership(fetcher, { itemType, itemId });
        setMemberCollectionIds(Array.isArray(res?.data) ? res.data : []);
      } catch {
        setMemberCollectionIds([]);
      }
    },
    [fetcher]
  );

  const handleAddToCollection = async (collectionId, wordSetIdOrItem, maybeItemType) => {
    const itemType =
      typeof wordSetIdOrItem === "object" && wordSetIdOrItem !== null
        ? wordSetIdOrItem.itemType
        : maybeItemType || "WORDSET";
    const itemId =
      typeof wordSetIdOrItem === "object" && wordSetIdOrItem !== null
        ? wordSetIdOrItem.itemId
        : wordSetIdOrItem;

    setLoading(true);
    try {
      await addCollectionItem(fetcher, collectionId, { itemType, itemId });
      setMemberCollectionIds((prev) =>
        prev.includes(collectionId) ? prev : [...prev, collectionId]
      );
      showNotification(
        ts("COLLECTIONS_ADD_WORDSET_SUCCESS") || "Đã lưu vào bộ sưu tập",
        "success"
      );
      return true;
    } catch (e) {
      showNotification(te(e.errorCode) || "Không thể lưu vào bộ sưu tập", "error");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromCollection = async (collectionId, { itemType, itemId }) => {
    setLoading(true);
    try {
      await removeCollectionItemByTarget(fetcher, collectionId, { itemType, itemId });
      setMemberCollectionIds((prev) => prev.filter((id) => id !== collectionId));
      showNotification("Đã gỡ khỏi bộ sưu tập", "success");
      return true;
    } catch (e) {
      showNotification(te(e.errorCode) || "Không thể gỡ khỏi bộ sưu tập", "error");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    handleAddToCollection,
    handleRemoveFromCollection,
    loadMembership,
    memberCollectionIds,
    loading,
  };
}

export default useAddToCollection;
