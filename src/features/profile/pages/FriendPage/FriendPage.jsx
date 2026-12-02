import classNames from "classnames/bind";
import styles from "./FriendPage.module.css";
import { Image, Images } from "@/assets/images";
import { UserX, MessageCircle, Search, Users } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFetcher } from "@api/fetcher";
import { useUser } from "@context/UserProvider/UserProvider";
import { useChatWindow } from "@context/ChatWindowProvider";
import useAppBase from "@hooks/useAppBase";

const c = classNames.bind(styles);

function FriendPage() {
  const { fetcher } = useFetcher();
  const { user: currentUser } = useUser();
  const { openChatWindow } = useChatWindow();
  const { showNotification, te } = useAppBase();
  const navigate = useNavigate();
  const { handle } = useParams();
  const username = handle?.startsWith("@") ? handle.slice(1) : undefined;

  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [removingId, setRemovingId] = useState(null);

  const isOwnProfile = !username || currentUser?.username === username;

  const fetchFriends = useCallback(async () => {
    if (!username && !currentUser?.id) return;
    setLoading(true);
    try {
      const response = await fetcher({
        url: "/api/v1/friends",
        method: "GET",
        params: {
          page: 0,
          size: 50,
          ...(username ? { username } : {}),
        },
      });

      const list = Array.isArray(response?.data) ? response.data : [];
      const mapped = list
        .map((item) => {
          const isRequesterProfile = username
            ? item.requester?.username?.toLowerCase() === username.toLowerCase()
            : item.requester?.id === currentUser?.id;
          const other = isRequesterProfile ? item.addressee : item.requester;
          return other ? { ...other, friendshipId: item.id } : null;
        })
        .filter(Boolean);

      setFriends(mapped);
    } catch (e) {
      console.error("Failed to fetch friends:", e);
    } finally {
      setLoading(false);
    }
  }, [username, currentUser?.id, fetcher]);

  useEffect(() => {
    fetchFriends();
  }, [fetchFriends]);

  const handleUnfriend = async (friendId) => {
    if (removingId) return;
    setRemovingId(friendId);
    try {
      await fetcher({
        url: `/api/v1/friends/request/${friendId}/remove`,
        method: "DELETE",
      });
      setFriends((prev) => prev.filter((f) => f.id !== friendId));
      showNotification("Đã hủy kết bạn", "success");
    } catch (e) {
      showNotification(te(e.errorCode) || e.message, "error");
    } finally {
      setRemovingId(null);
    }
  };

  const filteredFriends = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return friends;
    return friends.filter(
      (f) =>
        f.fullName?.toLowerCase().includes(q) ||
        f.username?.toLowerCase().includes(q)
    );
  }, [friends, searchQuery]);

  return (
    <div className={c("friendPage")}>
      <div className={c("header")}>
        <div>
          <h2 className={c("title")}>Bạn bè</h2>
          <span className={c("count")}>{friends.length} người bạn</span>
        </div>
      </div>

      <div className={c("searchWrapper")}>
        <Search size={16} className={c("searchIcon")} />
        <input
          type="text"
          placeholder="Tìm kiếm bạn bè theo tên hoặc @username..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={c("searchInput")}
        />
      </div>

      {loading ? (
        <div className={c("emptyState")}>
          <p>Đang tải danh sách bạn bè...</p>
        </div>
      ) : filteredFriends.length === 0 ? (
        <div className={c("emptyState")}>
          <div className={c("emptyIcon")}>
            <Users size={28} />
          </div>
          <p className={c("emptyTitle")}>
            {searchQuery
              ? "Không tìm thấy bạn bè phù hợp"
              : "Bạn chưa có người bạn nào"}
          </p>
          <span className={c("emptyDesc")}>
            Hãy kết bạn với mọi người ở trang chủ để cùng nhau học tập và trò chuyện!
          </span>
        </div>
      ) : (
        <div className={c("friendsGrid")}>
          {filteredFriends.map((friend) => (
            <div key={friend.id} className={c("friendCard")}>
              <div
                className={c("avatarWrap")}
                onClick={() => navigate(`/@${friend.username}`)}
              >
                <Image
                  src={friend.avatar}
                  fallback={Images.avatar}
                  className={c("avatar")}
                  alt={friend.fullName}
                />
              </div>

              <div
                className={c("info")}
                onClick={() => navigate(`/@${friend.username}`)}
              >
                <h3 className={c("name")}>{friend.fullName || friend.username}</h3>
                <span className={c("username")}>@{friend.username}</span>
              </div>

              <div className={c("actions")}>
                <button
                  type="button"
                  className={c("actionBtn", "primary")}
                  onClick={() => openChatWindow(friend)}
                  title="Nhắn tin"
                >
                  <MessageCircle size={16} />
                  <span>Nhắn tin</span>
                </button>
                {isOwnProfile && (
                  <button
                    type="button"
                    className={c("actionBtn", "danger")}
                    onClick={() => handleUnfriend(friend.id)}
                    disabled={removingId === friend.id}
                    title="Hủy kết bạn"
                  >
                    <UserX size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FriendPage;
