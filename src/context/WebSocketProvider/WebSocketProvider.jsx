import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { useToken } from "../AuthProvider/TokenContext";
import { useFetcher } from "@api/fetcher";
import { API_URL } from "@config/apiConfig";

const WebSocketContext = createContext(null);
export const useWebsocket = () => useContext(WebSocketContext);

export const WebSocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUserIds, setOnlineUserIds] = useState(() => new Set());
  const stompClientRef = useRef(null);
  const { getToken } = useToken();
  const { fetcher } = useFetcher();

  const isUserOnline = useCallback(
    (userId) => Boolean(userId && onlineUserIds.has(String(userId))),
    [onlineUserIds]
  );

  useEffect(() => {
    let client = null;

    const connect = async () => {
      const token = await getToken();
      if (!token) {
        console.error("Không có token để kết nối WebSocket");
        return;
      }

      const socket = new SockJS(`${API_URL}/ws?token=${token}`);

      client = new Client({
        webSocketFactory: () => socket,
        // debug: (str) => console.log("[STOMP]", str),
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
      });

      client.onConnect = (frame) => {
        setIsConnected(true);
        stompClientRef.current = client;
      };

      client.onStompError = (frame) => {
        console.error("STOMP error:", frame.headers["message"]);
        console.error("Body:", frame.body);
        setIsConnected(false);
      };

      client.onDisconnect = () => {
        // console.log(" WebSocket disconnected");
        setIsConnected(false);
      };

      client.activate();
    };

    connect();

    return () => {
      if (client && client.active) {
        // console.log("Disconnecting WebSocket...");
        client.deactivate();
      }
    };
  }, [getToken]);

  useEffect(() => {
    if (!isConnected || !stompClientRef.current) {
      setOnlineUserIds(new Set());
      return;
    }

    let cancelled = false;
    let initialLoaded = false;
    const pendingEvents = [];

    const applyPresenceEvent = (set, evt) => {
      if (!evt?.userId) return;
      const id = String(evt.userId);
      if (evt.online) {
        set.add(id);
      } else {
        set.delete(id);
      }
    };

    const subscription = stompClientRef.current.subscribe("/topic/presence", (message) => {
      try {
        const evt = JSON.parse(message.body);
        if (!initialLoaded) {
          pendingEvents.push(evt);
          return;
        }
        setOnlineUserIds((prev) => {
          const next = new Set(prev);
          applyPresenceEvent(next, evt);
          return next;
        });
      } catch (err) {
        console.error("Failed to parse presence event:", err);
      }
    });

    fetcher({ url: "/api/v1/presence/online", method: "GET" })
      .then((res) => {
        if (cancelled) return;
        const ids = Array.isArray(res?.data) ? res.data.map(String) : [];
        const next = new Set(ids);
        pendingEvents.forEach((evt) => applyPresenceEvent(next, evt));
        initialLoaded = true;
        setOnlineUserIds(next);
      })
      .catch((err) => {
        console.error("Failed to fetch online users:", err);
        initialLoaded = true;
      });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [isConnected, fetcher]);

  return (
    <WebSocketContext.Provider
      value={{
        isConnected,
        stompClientRef,
        onlineUserIds,
        isUserOnline,
      }}
    >
      {children}
    </WebSocketContext.Provider>
  );
};
