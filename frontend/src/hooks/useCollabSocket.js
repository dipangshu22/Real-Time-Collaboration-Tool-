import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { WS_ROOT } from "../lib/collabApi";

export const useCollabSocket = ({ roomId, userName, handlers }) => {
  const socketRef = useRef(null);
  const handlersRef = useRef(handlers);
  const [connectionState, setConnectionState] = useState("connecting");
  const stableUserId = useMemo(() => crypto.randomUUID(), []);

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  const sendEvent = useCallback((type, payload = {}) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      return false;
    }

    socket.send(JSON.stringify({ type, payload }));
    return true;
  }, []);

  useEffect(() => {
    setConnectionState("connecting");
    const socket = new WebSocket(
      `${WS_ROOT}/api/ws/rooms/${roomId}?user_id=${encodeURIComponent(stableUserId)}&name=${encodeURIComponent(userName)}`,
    );

    socketRef.current = socket;

    socket.onopen = () => {
      setConnectionState("connected");
      socket.send(JSON.stringify({ type: "sync_request", payload: {} }));
    };

    socket.onmessage = (message) => {
      const event = JSON.parse(message.data);
      handlersRef.current?.onEvent?.(event);
    };

    socket.onerror = () => {
      setConnectionState("error");
    };

    socket.onclose = () => {
      setConnectionState("disconnected");
    };

    return () => {
      socket.close();
    };
  }, [roomId, stableUserId, userName]);

  return {
    connectionState,
    sendEvent,
    stableUserId,
  };
};
