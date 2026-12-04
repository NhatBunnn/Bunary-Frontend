import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, Plus, Search, Users } from "lucide-react";
import { useChatMessage } from "@context/WebSocketProvider/ChatMessageProvider";
import { useChatWindow } from "@context/ChatWindowProvider";
import { useUser } from "@context/UserProvider/UserProvider";
import { useWebsocket } from "@context/WebSocketProvider/WebSocketProvider";
import UserAvatar from "@components/UserAvatar/UserAvatar";
import CreateGroupModal from "./CreateGroupModal/CreateGroupModal";
import styles from "./ChatInbox.module.css";
import classNames from "classnames/bind";

const c = classNames.bind(styles);

function formatRelativeTime(isoString) {
  if (!isoString) return "";
  const diffSec = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (diffSec < 60) return "Vừa xong";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}p`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}d`;
}

function ChatInbox() {
  const { conversations, totalUnreadCount, createGroupConversation } = useChatMessage();
  const { openChatWindow } = useChatWindow();
  const { user: currentUser } = useUser();
  const { isUserOnline } = useWebsocket() || {};

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all"); // "all" | "group" | "unread"
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const getConversationMeta = (conv) => {
    const isGroup = conv.type === "GROUP";
    if (isGroup) {
      return {
        title: conv.name || "Nhóm chat",
        avatar: conv.avatar,
        isGroup: true,
        memberCount: conv.participants?.length || 0,
      };
    }
    const other =
      conv.participants?.find((p) => p.id !== currentUser?.id) ||
      conv.participants?.[0];
    return {
      title: other?.fullName || other?.username || "Người dùng",
      avatar: other?.avatar,
      otherUserId: other?.id,
      isGroup: false,
      memberCount: 2,
    };
  };

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations.filter((conv) => {
      if (tab === "group" && conv.type !== "GROUP") return false;
      if (tab === "unread" && !(conv.unreadCount > 0)) return false;
      if (!q) return true;
      const { title } = getConversationMeta(conv);
      return title.toLowerCase().includes(q);
    });
  }, [conversations, search, tab, currentUser?.id]);

  return (
    <div className={c("chatInboxWrap")} ref={wrapRef}>
      <button
        type="button"
        className={c("triggerBtn", { active: open })}
        onClick={() => setOpen((prev) => !prev)}
        title="Tin nhắn"
      >
        <MessageCircle size={21} strokeWidth={2} />
        {totalUnreadCount > 0 && (
          <span className={c("badge")}>
            {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className={c("dropdown")}>
          <div className={c("dropdownHeader")}>
            <div>
              <span className={c("heading")}>Tin nhắn</span>
              {totalUnreadCount > 0 && (
                <span className={c("headingCount")}>{totalUnreadCount} mới</span>
              )}
            </div>
            <button
              type="button"
              className={c("createGroupBtn")}
              onClick={() => {
                setOpen(false);
                setShowCreateGroup(true);
              }}
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Tạo nhóm</span>
            </button>
          </div>

          <div className={c("searchBox")}>
            <Search size={14} className={c("searchIcon")} />
            <input
              type="text"
              placeholder="Tìm cuộc trò chuyện..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className={c("tabs")}>
            <button
              type="button"
              className={c("tabBtn", { active: tab === "all" })}
              onClick={() => setTab("all")}
            >
              Tất cả
            </button>
            <button
              type="button"
              className={c("tabBtn", { active: tab === "group" })}
              onClick={() => setTab("group")}
            >
              Nhóm
            </button>
            <button
              type="button"
              className={c("tabBtn", { active: tab === "unread" })}
              onClick={() => setTab("unread")}
            >
              Chưa đọc
            </button>
          </div>

          <div className={c("list")}>
            {filteredConversations.length === 0 ? (
              <div className={c("empty")}>
                <div className={c("emptyIcon")}>
                  <MessageCircle size={24} />
                </div>
                <div className={c("emptyTitle")}>
                  {tab === "unread"
                    ? "Không có tin nhắn chưa đọc"
                    : tab === "group"
                      ? "Chưa có nhóm chat nào"
                      : "Chưa có cuộc trò chuyện nào"}
                </div>
                <div className={c("emptyDesc")}>
                  Nhắn tin cho bạn bè hoặc bấm Tạo nhóm để bắt đầu.
                </div>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const meta = getConversationMeta(conv);
                const hasUnread = (conv.unreadCount || 0) > 0;

                return (
                  <div
                    key={conv.id}
                    className={c("item", { unread: hasUnread })}
                    onClick={() => {
                      openChatWindow(conv);
                      setOpen(false);
                    }}
                  >
                    <div className={c("avatarWrap")}>
                      {meta.isGroup ? (
                        <div className={c("groupAvatar")}>
                          <Users size={18} />
                        </div>
                      ) : (
                        <UserAvatar
                          src={meta.avatar}
                          alt={meta.title}
                          size={44}
                          status={isUserOnline?.(meta.otherUserId) ? "online" : undefined}
                        />
                      )}
                    </div>

                    <div className={c("itemBody")}>
                      <div className={c("itemTop")}>
                        <span className={c("itemTitle")}>{meta.title}</span>
                        <span className={c("itemTime")}>
                          {formatRelativeTime(conv.lastMessageAt)}
                        </span>
                      </div>
                      <div className={c("itemBottom")}>
                        <span className={c("lastMsg")}>
                          {conv.lastMessageContent || "Bắt đầu cuộc trò chuyện"}
                        </span>
                        {hasUnread && (
                          <span className={c("unreadPill")}>{conv.unreadCount}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {showCreateGroup && (
        <CreateGroupModal
          mode="create"
          onClose={() => setShowCreateGroup(false)}
          onSubmit={async (name, memberIds) => {
            const conv = await createGroupConversation(name, memberIds);
            setShowCreateGroup(false);
            if (conv) {
              openChatWindow(conv);
            }
          }}
        />
      )}
    </div>
  );
}

export default ChatInbox;
