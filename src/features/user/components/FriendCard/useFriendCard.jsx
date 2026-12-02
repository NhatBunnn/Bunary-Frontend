import { useFetcher } from "@api/fetcher";
import useAppBase from "@hooks/useAppBase";
import { useEffect, useState } from "react";

function useFriendCard(initialStatus = "NONE") {
  const { te, showNotification } = useAppBase();
  const { fetcher } = useFetcher();

  const [status, setStatus] = useState(initialStatus || "NONE");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialStatus) {
      setStatus(initialStatus);
    }
  }, [initialStatus]);

  const sendFriendRequest = async (addresseeId) => {
    setLoading(true);
    try {
      await fetcher({
        url: `/api/v1/friends/request/${addresseeId}`,
        method: "POST",
      });
      setStatus("PENDING_SENT");
    } catch (e) {
      if (e?.errorCode === "FRIEND_REQUEST_ALREADY_EXISTS") {
        setStatus("PENDING_SENT");
      } else if (e?.errorCode === "FRIENDSHIP_ALREADY_EXISTS") {
        setStatus("ACCEPTED");
      }
      showNotification(te(e.errorCode) || e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const unsendFriendRequest = async (addresseeId) => {
    setLoading(true);
    try {
      await fetcher({
        url: `/api/v1/friends/request/${addresseeId}`,
        method: "DELETE",
      });
      setStatus("NONE");
    } catch (e) {
      showNotification(te(e.errorCode) || e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const acceptFriendRequest = async (requesterId) => {
    setLoading(true);
    try {
      await fetcher({
        url: `/api/v1/friends/request/${requesterId}/accept`,
        method: "POST",
      });
      setStatus("ACCEPTED");
    } catch (e) {
      showNotification(te(e.errorCode) || e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const isRequestFriend = status === "PENDING_SENT" || status === "PENDING";

  return {
    status,
    isRequestFriend,
    loading,
    sendFriendRequest,
    unsendFriendRequest,
    acceptFriendRequest,
  };
}

export default useFriendCard;
