import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useChatMessage } from "./WebSocketProvider/ChatMessageProvider";

const ChatWindowContext = createContext();

export const useChatWindow = () => useContext(ChatWindowContext);

function ChatWindowProvider({ children }) {
  const [openConversations, setOpenConversations] = useState([]);
  const [minimizedIds, setMinimizedIds] = useState([]);
  const {
    conversations,
    getOrCreateDirectConversation,
    markAsRead,
    setOpenConversationIds,
  } = useChatMessage();

  // Only expanded (non-minimized) windows count as actively open for auto-read
  useEffect(() => {
    const activeIds = openConversations
      .filter((c) => !minimizedIds.includes(c.id))
      .map((c) => c.id);
    setOpenConversationIds(activeIds);
  }, [openConversations, minimizedIds, setOpenConversationIds]);

  // Keep open conversation metadata synced with conversations list
  useEffect(() => {
    setOpenConversations((prev) =>
      prev.map((openConv) => {
        const latest = conversations.find((c) => c.id === openConv.id);
        return latest || openConv;
      })
    );
  }, [conversations]);

  const addConversationToWindow = useCallback(
    (conv) => {
      if (!conv?.id) return;
      setOpenConversations((prev) => {
        if (prev.some((c) => c.id === conv.id)) {
          return prev;
        }
        if (prev.length < 5) {
          return [...prev, conv];
        }
        return [...prev.slice(1), conv];
      });
      setMinimizedIds((prev) => prev.filter((id) => id !== conv.id));
      markAsRead(conv.id);
    },
    [markAsRead]
  );

  const openChatWindow = useCallback(
    async (target) => {
      if (!target?.id) return;

      if (
        target.type === "DIRECT" ||
        target.type === "GROUP" ||
        Array.isArray(target.participants)
      ) {
        addConversationToWindow(target);
        return;
      }

      try {
        const conv = await getOrCreateDirectConversation(target.id);
        if (conv) {
          addConversationToWindow(conv);
        }
      } catch (error) {
        console.error("Failed to open direct chat:", error);
      }
    },
    [addConversationToWindow, getOrCreateDirectConversation]
  );

  const minimizeChatWindow = useCallback((convOrId) => {
    const targetId = typeof convOrId === "string" ? convOrId : convOrId?.id;
    if (!targetId) return;
    setMinimizedIds((prev) => (prev.includes(targetId) ? prev : [...prev, targetId]));
  }, []);

  const restoreChatWindow = useCallback(
    (convOrId) => {
      const targetId = typeof convOrId === "string" ? convOrId : convOrId?.id;
      if (!targetId) return;
      setMinimizedIds((prev) => prev.filter((id) => id !== targetId));
      markAsRead(targetId);
    },
    [markAsRead]
  );

  const closeChatWindow = useCallback((convOrId) => {
    const targetId = typeof convOrId === "string" ? convOrId : convOrId?.id;
    if (!targetId) return;
    setOpenConversations((prev) => prev.filter((c) => c.id !== targetId));
    setMinimizedIds((prev) => prev.filter((id) => id !== targetId));
  }, []);

  return (
    <ChatWindowContext.Provider
      value={{
        openConversations,
        openReceivers: openConversations,
        minimizedIds,
        openChatWindow,
        minimizeChatWindow,
        restoreChatWindow,
        closeChatWindow,
      }}
    >
      {children}
    </ChatWindowContext.Provider>
  );
}

export default ChatWindowProvider;
