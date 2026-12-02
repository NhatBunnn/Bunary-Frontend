import styles from "./FriendCard.module.css";
import classNames from "classnames/bind";
import { Image, Images } from "@assets/images";
import useFriendCard from "./useFriendCard";
import { MessageCircle, UserPlus, UserCheck, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

const c = classNames.bind(styles);

function FriendCard({ user, openChatWindow, className }) {
  const {
    status,
    isRequestFriend,
    loading,
    sendFriendRequest,
    unsendFriendRequest,
    acceptFriendRequest,
  } = useFriendCard(user?.friendshipStatus);

  const navigate = useNavigate();

  const handleFriendAction = (e) => {
    e.stopPropagation();
    if (loading) return;
    if (isRequestFriend) {
      unsendFriendRequest(user.id);
    } else if (status === "PENDING_RECEIVED") {
      acceptFriendRequest(user.id);
    } else if (status !== "ACCEPTED") {
      sendFriendRequest(user.id);
    }
  };

  const renderFriendButton = () => {
    if (status === "ACCEPTED") return null;

    if (isRequestFriend) {
      return (
        <button
          type="button"
          className={c("btn", "btnPending")}
          onClick={handleFriendAction}
          disabled={loading}
        >
          <Clock size={15} />
          <span>{loading ? "Đang xử lý..." : "Hủy lời mời"}</span>
        </button>
      );
    }

    if (status === "PENDING_RECEIVED") {
      return (
        <button
          type="button"
          className={c("btn", "btnPrimary")}
          onClick={handleFriendAction}
          disabled={loading}
        >
          <UserCheck size={15} />
          <span>{loading ? "Đang xử lý..." : "Chấp nhận"}</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        className={c("btn", "btnPrimary")}
        onClick={handleFriendAction}
        disabled={loading}
      >
        <UserPlus size={15} />
        <span>{loading ? "Đang gửi..." : "Kết bạn"}</span>
      </button>
    );
  };

  return (
    <div
      className={c("friendCard", className)}
      onClick={() => navigate(`/u/${user?.username}`)}
    >
      <div className={c("imageContainer")}>
        <Image src={user?.avatar || Images.avatar} alt={user?.fullName} />
      </div>

      <div className={c("info")}>
        <div className={c("textGroup")}>
          <div className={c("name")} title={user?.fullName}>
            {user?.fullName || "Người dùng"}
          </div>
          {user?.username && (
            <div className={c("username")} title={`@${user.username}`}>
              @{user.username}
            </div>
          )}
        </div>

        <div className={c("actions")}>
          {renderFriendButton()}
          <button
            type="button"
            className={c("btn", "btnSecondary")}
            onClick={(e) => {
              e.stopPropagation();
              openChatWindow(user);
            }}
          >
            <MessageCircle size={15} />
            <span>Nhắn tin</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default FriendCard;
