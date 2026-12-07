import { useCallback, useEffect, useState } from "react";
import { useFetcher } from "@/api/fetcher";
import { feedPet, getUserPetStatus, petCompanion } from "../api/petApi";

export function usePetCompanion(userId) {
  const { fetcher } = useFetcher();
  const [petData, setPetData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchPet = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getUserPetStatus(fetcher, userId);
      setPetData(res?.data ?? res ?? null);
    } catch (err) {
      setError(err?.response?.data?.message || "Không thể tải trạng thái thú cưng");
    } finally {
      setLoading(false);
    }
  }, [fetcher, userId]);

  useEffect(() => {
    fetchPet();
  }, [fetchPet]);

  const handlePet = useCallback(async () => {
    if (!userId || submitting) return null;
    if (petData?.state === "HIBERNATING") {
      return { blocked: true, message: "Capybara đang ngủ đông, hãy cho ăn để đánh thức!" };
    }
    setSubmitting(true);
    try {
      const res = await petCompanion(fetcher, userId);
      const updated = res?.data ?? res;
      if (updated) setPetData(updated);
      return { ok: true, data: updated };
    } catch (err) {
      return {
        ok: false,
        message: err?.response?.data?.message || "Không thể xoa đầu lúc này",
      };
    } finally {
      setSubmitting(false);
    }
  }, [fetcher, petData?.state, submitting, userId]);

  const handleFeed = useCallback(
    async (itemId) => {
      if (!itemId || submitting) return null;
      setSubmitting(true);
      try {
        const res = await feedPet(fetcher, itemId);
        const updated = res?.data ?? res;
        if (updated) setPetData(updated);
        return { ok: true, data: updated };
      } catch (err) {
        return {
          ok: false,
          message: err?.response?.data?.message || "Không thể cho ăn lúc này",
        };
      } finally {
        setSubmitting(false);
      }
    },
    [fetcher, submitting]
  );

  return {
    petData,
    loading,
    submitting,
    error,
    refetchPet: fetchPet,
    handlePet,
    handleFeed,
  };
}
