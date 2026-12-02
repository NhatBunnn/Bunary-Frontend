import { useChatWindow } from "@/context/ChatWindowProvider";
import { useUser } from "@/context/UserProvider/UserProvider";
import ChatWindow from "./ChatWindow/ChatWindow";
import { useChatMessage } from "@/context/WebSocketProvider/ChatMessageProvider";
import { Image, Images } from "@/assets/images";
import { Users, X } from "lucide-react";
import styles from "./ChatWindowContainer.module.css";
import classNames from "classnames/bind";

const c = classNames.bind(styles);

function ChatWindowContainer() {
  const {
    openConversations,
    minimizedIds,
    minimizeChatWindow,
    restoreChatWindow,
    closeChatWindow,
  } = useChatWindow();
  const {
    sendMessageChat,
    messagesByConv,
    fetchMessages,
    markAsRead,
    createGroupConversation,
    addGroupMembers,
    leaveGroup,
  } = useChatMessage();
  const { openChatWindow } = useChatWindow();
  const { user } = useUser();

  if (!openConversations || openConversations.length === 0) return null;

  const expandedList = openConversations.filter(
    (conv) => !minimizedIds.includes(conv.id)
  );
  const bubbleList = openConversations.filter((conv) =>
    minimizedIds.includes(conv.id)
  );

  const getConvMeta = (conv) => {
    const isGroup = conv.type === "GROUP";
    if (isGroup) {
      return {
        title: conv.name || "Nhóm chat",
        avatar: conv.avatar,
        isGroup: true,
      };
    }
    const other =
      conv.participants?.find((p) => p.id !== user?.id) ||
      conv.participants?.[0];
    return {
      title: other?.fullName || other?.username || "Người dùng",
      avatar: other?.avatar,
      isGroup: false,
    };
  };

  return (
    <>
      {expandedList.length > 0 && (
        <div
          className={c("windowsRow", { hasBubbles: bubbleList.length > 0 })}
        >
          {expandedList.map((conv) => (
            <ChatWindow
              key={conv.id}
              onMinimize={minimizeChatWindow}
              onClose={closeChatWindow}
              sender={user}
              conversation={conv}
              sendMessageChat={sendMessageChat}
              convMessages={messagesByConv[conv.id]}
              fetchMessages={fetchMessages}
              markAsRead={markAsRead}
              createGroupConversation={createGroupConversation}
              openChatWindow={openChatWindow}
              addGroupMembers={addGroupMembers}
              leaveGroup={leaveGroup}
            />
          ))}
        </div>
      )}

      {bubbleList.length > 0 && (
        <div className={c("bubblesCol")}>
          {bubbleList.map((conv) => {
            const meta = getConvMeta(conv);
            const unread = conv.unreadCount || 0;

            return (
              <div
                key={conv.id}
                className={c("bubbleItem")}
                onClick={() => restoreChatWindow(conv.id)}
              >
                <div className={c("bubbleAvatarWrap")}>
                  {meta.isGroup ? (
                    <div className={c("bubbleGroupAvatar")}>
                      <Users size={22} />
                    </div>
                  ) : (
                    <Image
                      src={meta.avatar}
                      fallback={Images.avatar}
                      size="50px"
                      isCircled={true}
                    />
                  )}
                </div>

                {unread > 0 && (
                  <span className={c("bubbleUnread")}>
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}

                <button
                  type="button"
                  className={c("bubbleClose")}
                  onClick={(e) => {
                    e.stopPropagation();
                    closeChatWindow(conv.id);
                  }}
                  title="Đóng"
                >
                  <X size={12} strokeWidth={2.5} />
                </button>

                <div className={c("bubbleTooltip")}>
                  <div className={c("tooltipName")}>{meta.title}</div>
                  {conv.lastMessageContent && (
                    <div className={c("tooltipPreview")}>
                      {conv.lastMessageContent}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

export default ChatWindowContainer;
