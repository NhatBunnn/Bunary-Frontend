import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./ChatWindow.module.css";
import classNames from "classnames/bind";
import {
  faClose,
  faPaperPlane,
  faUsers,
  faUserPlus,
  faRightFromBracket,
  faEllipsisVertical,
  faMinus,
} from "@fortawesome/free-solid-svg-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import MessageItem from "./component/MessageItem";
import { Images } from "@/assets/images";
import UserAvatar from "@/components/UserAvatar/UserAvatar";
import { useWebsocket } from "@/context/WebSocketProvider/WebSocketProvider";
import CreateGroupModal from "../../CreateGroupModal/CreateGroupModal";

const c = classNames.bind(styles);

function ChatWindow({
  sender,
  conversation,
  sendMessageChat,
  convMessages,
  onMinimize,
  onClose,
  fetchMessages,
  markAsRead,
  createGroupConversation,
  openChatWindow,
  addGroupMembers,
  leaveGroup,
}) {
  const [messageContent, setMessageContent] = useState("");
  const [showGroupMenu, setShowGroupMenu] = useState(false);
  const [showAddMembers, setShowAddMembers] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const chatBodyRef = useRef(null);
  const prevLastMsgIdRef = useRef(null);

  const { isUserOnline } = useWebsocket() || {};
  const isGroup = conversation?.type === "GROUP";
  const messages = convMessages?.items || [];
  const hasMore = convMessages?.hasMore ?? false;
  const currentPage = convMessages?.page ?? 0;

  const otherParticipant = useMemo(() => {
    if (isGroup) return null;
    return (
      conversation?.participants?.find((p) => p.id !== sender?.id) ||
      conversation?.participants?.[0] ||
      null
    );
  }, [isGroup, conversation, sender?.id]);

  const isOtherOnline = Boolean(!isGroup && isUserOnline?.(otherParticipant?.id));

  const title = isGroup
    ? conversation?.name || "Nhóm chat"
    : otherParticipant?.fullName || "Người dùng";

  const subtitle = isGroup
    ? `${conversation?.participants?.length || 0} thành viên`
    : isOtherOnline
      ? "Đang hoạt động"
      : otherParticipant?.username
        ? `@${otherParticipant.username}`
        : "Tin nhắn trực tiếp";

  // Fetch initial messages when conversation changes
  useEffect(() => {
    if (!conversation?.id) return;
    if (!convMessages?.fetched) {
      fetchMessages(conversation.id, 0);
    }
    markAsRead(conversation.id);
  }, [conversation?.id, convMessages?.fetched, fetchMessages, markAsRead]);

  // Auto-scroll only when the latest message changes (not when prepending older messages)
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    const lastId = lastMsg?.id || `${messages.length}`;
    if (lastId && lastId !== prevLastMsgIdRef.current) {
      prevLastMsgIdRef.current = lastId;
      if (chatBodyRef.current) {
        chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
      }
    }
  }, [messages]);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const prevScrollHeight = chatBodyRef.current?.scrollHeight || 0;
    await fetchMessages(conversation.id, currentPage + 1);
    setLoadingMore(false);
    requestAnimationFrame(() => {
      if (chatBodyRef.current) {
        chatBodyRef.current.scrollTop =
          chatBodyRef.current.scrollHeight - prevScrollHeight;
      }
    });
  };

  const handleSend = () => {
    if (!messageContent.trim()) return;
    const sent = sendMessageChat(conversation.id, messageContent);
    if (sent) {
      setMessageContent("");
    }
  };

  const handleLeaveGroup = async () => {
    setShowGroupMenu(false);
    await leaveGroup(conversation.id);
    onClose(conversation);
  };

  const canSend = messageContent.trim().length > 0;

  return (
    <div className={c("chatWindow")}>
      <div className={c("chatHeader")}>
        {isGroup ? (
          <div className={c("groupAvatar")}>
            <FontAwesomeIcon icon={faUsers} />
          </div>
        ) : (
          <UserAvatar
            src={otherParticipant?.avatar || Images.avatar}
            alt={title}
            size={38}
            status={isOtherOnline ? "online" : undefined}
            className={c("headerAvatar")}
          />
        )}

        <div
          className={c("headerInfo")}
          onClick={() => onMinimize?.(conversation)}
          title="Thu gọn thành bong bóng"
        >
          <div className={c("name")} title={title}>
            {title}
          </div>
          <div className={c("status")}>{subtitle}</div>
        </div>

        <div className={c("headerActions")}>
          {!isGroup && (
            <div
              className={c("iconBtn")}
              onClick={() => setShowCreateGroup(true)}
              title={`Tạo nhóm với ${title}`}
            >
              <FontAwesomeIcon icon={faUserPlus} />
            </div>
          )}
          <div
            className={c("iconBtn")}
            onClick={() => onMinimize?.(conversation)}
            title="Thu gọn thành bong bóng"
          >
            <FontAwesomeIcon icon={faMinus} />
          </div>
          {isGroup && (
            <div className={c("menuWrap")}>
              <div
                className={c("iconBtn")}
                onClick={() => setShowGroupMenu((prev) => !prev)}
                title="Tùy chọn nhóm"
              >
                <FontAwesomeIcon icon={faEllipsisVertical} />
              </div>
              {showGroupMenu && (
                <div className={c("groupMenu")}>
                  <button
                    type="button"
                    className={c("groupMenuItem")}
                    onClick={() => {
                      setShowGroupMenu(false);
                      setShowAddMembers(true);
                    }}
                  >
                    <FontAwesomeIcon icon={faUserPlus} />
                    <span>Thêm thành viên</span>
                  </button>
                  <button
                    type="button"
                    className={c("groupMenuItem", "danger")}
                    onClick={handleLeaveGroup}
                  >
                    <FontAwesomeIcon icon={faRightFromBracket} />
                    <span>Rời nhóm</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <div
            className={c("iconBtn", "close")}
            onClick={() => onClose(conversation)}
            title="Đóng"
          >
            <FontAwesomeIcon icon={faClose} />
          </div>
        </div>
      </div>

      <div className={c("chatBody")} ref={chatBodyRef}>
        {hasMore && (
          <div className={c("loadMoreWrap")}>
            <button
              type="button"
              className={c("loadMoreBtn")}
              onClick={handleLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? "Đang tải..." : "Xem tin nhắn cũ hơn"}
            </button>
          </div>
        )}

        {messages.length === 0 ? (
          <div className={c("emptyChat")}>
            Hãy gửi lời chào để bắt đầu cuộc trò chuyện!
          </div>
        ) : (
          messages.map((data, i) => {
            const isSystem = data.type === "SYSTEM";
            const isMe = data.senderId === sender?.id;
            const prevMsg = i > 0 ? messages[i - 1] : null;
            const nextMsg = i < messages.length - 1 ? messages[i + 1] : null;

            const showSenderName =
              isGroup &&
              !isMe &&
              !isSystem &&
              (!prevMsg ||
                prevMsg.senderId !== data.senderId ||
                prevMsg.type === "SYSTEM");

            let showAvatar = !isMe && !isSystem;
            if (
              nextMsg &&
              nextMsg.senderId === data.senderId &&
              nextMsg.type !== "SYSTEM"
            ) {
              showAvatar = false;
            }

            return (
              <MessageItem
                key={data.id || i}
                content={data.messageContent}
                src={data.senderAvatar || otherParticipant?.avatar}
                showAvatar={showAvatar}
                isMe={isMe}
                senderName={data.senderName}
                showSenderName={showSenderName}
                type={data.type || "TEXT"}
              />
            );
          })
        )}
      </div>

      <div className={c("chatInput")}>
        <input
          placeholder="Aa"
          value={messageContent}
          onChange={(e) => setMessageContent(e.target.value)}
          onFocus={() => markAsRead(conversation.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <div
          className={c("sendBtn", { active: canSend })}
          onClick={handleSend}
        >
          <FontAwesomeIcon icon={faPaperPlane} />
        </div>
      </div>

      {showAddMembers && (
        <CreateGroupModal
          mode="add"
          existingMemberIds={conversation?.participants?.map((p) => p.id) || []}
          onClose={() => setShowAddMembers(false)}
          onSubmit={async (_, memberIds) => {
            await addGroupMembers(conversation.id, memberIds);
            setShowAddMembers(false);
          }}
        />
      )}

      {showCreateGroup && (
        <CreateGroupModal
          mode="create"
          initialSelectedIds={otherParticipant?.id ? [otherParticipant.id] : []}
          onClose={() => setShowCreateGroup(false)}
          onSubmit={async (name, memberIds) => {
            const conv = await createGroupConversation(name, memberIds);
            setShowCreateGroup(false);
            if (conv) {
              openChatWindow?.(conv);
            }
          }}
        />
      )}
    </div>
  );
}

export default ChatWindow;
