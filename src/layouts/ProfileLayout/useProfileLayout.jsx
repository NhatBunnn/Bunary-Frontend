import { useFetcher } from "@api/fetcher";
import { useUser } from "@/context/UserProvider/UserProvider";
import useAppBase from "@hooks/useAppBase";
import { useCallback, useState } from "react";
import { useParams } from "react-router-dom";

function useProfileLayout() {
  const { setLoading, loading } = useAppBase();
  const { fetcher } = useFetcher();
  const { user: currentUser } = useUser() || {};

  const [user, setUser] = useState({});
  const [profile, setProfile] = useState({});
  const [friendStatus, setFriendStatus] = useState("NONE");
  const [notFound, setNotFound] = useState(false);

  const { handle } = useParams();
  const username = handle?.startsWith("@") ? handle.slice(1) : null;

  const fetchUserByUserName = useCallback(async () => {
    if (!username) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setNotFound(false);
    try {
      const res = await fetcher({
        url: `/api/v1/users/username/${username}`,
        method: "GET",
      });

      if (res?.data) {
        let userData = res.data;

        const isOwn =
          currentUser?.id && userData.id && currentUser.id === userData.id;
        if (isOwn) {
          try {
            const statsRes = await fetcher({
              url: "/api/v1/users/me/stats",
              method: "GET",
            });
            if (statsRes?.data) {
              userData = {
                ...userData,
                streak: statsRes.data.streak ?? userData.streak,
                learnedWordsCount:
                  statsRes.data.learnedWordsCount ?? userData.learnedWordsCount,
                xp: statsRes.data.xp ?? userData.xp,
                point: statsRes.data.point ?? userData.point,
              };
            }
          } catch {
            // stats optional
          }
        }

        setUser(userData);
        setProfile(userData.profile || {});
        setFriendStatus(userData.friendshipStatus || "NONE");
      } else {
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [username, currentUser?.id, fetcher, setLoading]);

  return {
    fetchUserByUserName,
    user,
    profile,
    loading,
    notFound,
    friendStatus,
    setFriendStatus,
    username,
  };
}

export default useProfileLayout;
