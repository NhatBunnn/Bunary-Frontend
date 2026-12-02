import { useFetcher } from "@api/fetcher";
import { useWebsocket } from "@context/WebSocketProvider/WebSocketProvider";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const ChatMessageContext = createContext(null);

export const useChatMessage = () => useContext(ChatMessageContext);

function ChatMessageProvider({ children }) {
  const { stompClientRef, isConnected } = useWebsocket();
  const { fetcher } = useFetcher();

  const [conversations, setConversations] = useState([]);
  const [messagesByConv, setMessagesByConv] = useState({});
  const openConvIdsRef = useRef(new Set());

  const setOpenConversationIds = useCallback((ids) => {
    openConvIdsRef.current = new Set(ids);
  }, []);

  const fetchConversations = useCallback(async () => {
    try {
      const response = await fetcher({
        url: "/api/v1/chat/conversations",
        method: "GET",
      });
      if (Array.isArray(response?.data)) {
        setConversations(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
    }
  }, [fetcher]);

  useEffect(() => {
    if (isConnected) {
      fetchConversations();
    }
  }, [isConnected, fetchConversations]);

  useEffect(() => {
    if (!stompClientRef?.current || !isConnected) return;

    const client = stompClientRef.current;

    const subscription = client.subscribe("/user/queue/messages", (message) => {
      const newMsg = JSON.parse(message.body);
      const convId = newMsg.conversationId;
      if (!convId) return;

      setMessagesByConv((prev) => {
        const existing = prev[convId] || { items: [], page: 0, hasMore: true, fetched: false };
        if (newMsg.id && existing.items.some((m) => m.id === newMsg.id)) {
          return prev;
        }
        return {
          ...prev,
          [convId]: {
            ...existing,
            items: [...existing.items, newMsg],
          },
        };
      });

      setConversations((prev) => {
        const idx = prev.findIndex((c) => c.id === convId);
        if (idx === -1) {
          fetchConversations();
          return prev;
        }
        const target = prev[idx];
        const isOpen = openConvIdsRef.current.has(convId);
        const updated = {
          ...target,
          lastMessageContent: newMsg.messageContent,
          lastMessageSenderId: newMsg.senderId,
          lastMessageAt: newMsg.timestamp,
          unreadCount: isOpen ? 0 : (target.unreadCount || 0) + 1,
        };
        const rest = prev.filter((c) => c.id !== convId);
        return [updated, ...rest];
      });
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [stompClientRef, isConnected, fetchConversations]);

  const fetchMessages = useCallback(
    async (conversationId, page = 0) => {
      if (!conversationId) return;

      try {
        const response = await fetcher({
          url: `/api/v1/chat/conversations/${conversationId}/messages`,
          method: "GET",
          params: { page, size: 20 },
        });

        const rawList = Array.isArray(response?.data) ? response.data : [];
        const sortedAsc = [...rawList].sort(
          (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        );

        const pagination = response?.pagination;
        const hasMore = pagination
          ? pagination.currentPage + 1 < pagination.totalPages
          : rawList.length === 20;

        setMessagesByConv((prev) => {
          const existing = prev[conversationId] || { items: [], page: 0, hasMore: true, fetched: false };
          if (page === 0) {
            return {
              ...prev,
              [conversationId]: {
                items: sortedAsc,
                page: 0,
                hasMore,
                fetched: true,
              },
            };
          }

          const existingIds = new Set(existing.items.map((m) => m.id));
          const olderUnique = sortedAsc.filter((m) => !existingIds.has(m.id));
          return {
            ...prev,
            [conversationId]: {
              items: [...olderUnique, ...existing.items],
              page,
              hasMore,
              fetched: true,
            },
          };
        });
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      }
    },
    [fetcher]
  );

  const markAsRead = useCallback(
    async (conversationId) => {
      if (!conversationId) return;
      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c))
      );
      try {
        await fetcher({
          url: `/api/v1/chat/conversations/${conversationId}/read`,
          method: "POST",
        });
      } catch (error) {
        console.error("Failed to mark as read:", error);
      }
    },
    [fetcher]
  );

  const sendMessageChat = useCallback(
    (conversationId, messageContent) => {
      const client = stompClientRef.current;
      if (!client || !client.connected) {
        console.warn("WebSocket chưa kết nối");
        return false;
      }

      const trimmed = messageContent?.trim();
      if (!trimmed) return false;

      client.publish({
        destination: "/app/chat.send",
        body: JSON.stringify({
          conversationId,
          messageContent: trimmed,
        }),
      });
      return true;
    },
    [stompClientRef]
  );

  const getOrCreateDirectConversation = useCallback(
    async (targetUserId) => {
      const response = await fetcher({
        url: `/api/v1/chat/conversations/direct/${targetUserId}`,
        method: "POST",
      });
      const conv = response?.data;
      if (conv) {
        setConversations((prev) => {
          const exists = prev.some((c) => c.id === conv.id);
          return exists ? prev.map((c) => (c.id === conv.id ? conv : c)) : [conv, ...prev];
        });
      }
      return conv;
    },
    [fetcher]
  );

  const createGroupConversation = useCallback(
    async (name, memberIds) => {
      const response = await fetcher({
        url: "/api/v1/chat/conversations/group",
        method: "POST",
        data: { name, memberIds },
      });
      const conv = response?.data;
      if (conv) {
        setConversations((prev) => [conv, ...prev.filter((c) => c.id !== conv.id)]);
      }
      return conv;
    },
    [fetcher]
  );

  const addGroupMembers = useCallback(
    async (conversationId, memberIds) => {
      const response = await fetcher({
        url: `/api/v1/chat/conversations/${conversationId}/members`,
        method: "POST",
        data: { memberIds },
      });
      const conv = response?.data;
      if (conv) {
        setConversations((prev) => prev.map((c) => (c.id === conv.id ? conv : c)));
      }
      return conv;
    },
    [fetcher]
  );

  const leaveGroup = useCallback(
    async (conversationId) => {
      await fetcher({
        url: `/api/v1/chat/conversations/${conversationId}/leave`,
        method: "POST",
      });
      setConversations((prev) => prev.filter((c) => c.id !== conversationId));
    },
    [fetcher]
  );

  const totalUnreadCount = conversations.reduce(
    (sum, c) => sum + (c.unreadCount || 0),
    0
  );

  return (
    <ChatMessageContext.Provider
      value={{
        conversations,
        totalUnreadCount,
        messagesByConv,
        fetchConversations,
        fetchMessages,
        sendMessageChat,
        markAsRead,
        getOrCreateDirectConversation,
        createGroupConversation,
        addGroupMembers,
        leaveGroup,
        setOpenConversationIds,
      }}
    >
      {children}
    </ChatMessageContext.Provider>
  );
}

export default ChatMessageProvider;
