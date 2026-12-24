import { getSocket } from "./socket";

export type RealtimeEvent =
  | { type: "NEW_MESSAGE"; chatId: string; message: any }
  | { type: "PRESENCE"; userId: string; online: boolean }
  | {
      type: "REACTIONS";
      chatId: string;
      messageId: string;
      reactions: { emoji: string; userId: string }[];
    };

export function conversationId(a: string, b: string) {
  return [a, b].sort().join("__");
}

export function broadcastMessage(
  chatId: string,
  payload: { text?: string; type?: string; image?: string; replyTo?: string },
) {
  const socket = getSocket();
  if (!socket.connected) return;
  socket.emit("chat:send", {
    chatId,
    text: payload.text || "",
    type: payload.type || "text",
    image: payload.image || "",
    replyTo: payload.replyTo || "",
  });
}

export function sendReaction(chatId: string, messageId: string, emoji: string) {
  const socket = getSocket();
  if (!socket.connected) return;
  socket.emit("chat:react", { chatId, messageId, emoji });
}

export function joinChatRoom(chatId: string | number) {
  const socket = getSocket();
  if (socket.connected) socket.emit("chat:join", String(chatId));
}

export function leaveChatRoom(chatId: string | number) {
  const socket = getSocket();
  if (socket.connected) socket.emit("chat:leave", String(chatId));
}

export function onRealtime(callback: (event: RealtimeEvent) => void) {
  const socket = getSocket();

  const msgHandler = (data: { chatId: string; message: any }) => {
    callback({
      type: "NEW_MESSAGE",
      chatId: data.chatId,
      message: data.message,
    });
  };

  const presenceHandler = (data: { userId: string; online: boolean }) => {
    callback({ type: "PRESENCE", userId: data.userId, online: data.online });
  };

  const reactionsHandler = (data: {
    chatId: string;
    messageId: string;
    reactions: { emoji: string; userId: string }[];
  }) => {
    callback({
      type: "REACTIONS",
      chatId: data.chatId,
      messageId: data.messageId,
      reactions: data.reactions,
    });
  };

  socket.on("chat:message", msgHandler);
  socket.on("presence:update", presenceHandler);
  socket.on("chat:reactions", reactionsHandler);

  return () => {
    socket.off("chat:message", msgHandler);
    socket.off("presence:update", presenceHandler);
    socket.off("chat:reactions", reactionsHandler);
  };
}
