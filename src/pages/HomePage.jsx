import React, { useState, useEffect, useCallback, useRef } from "react";
import ChatContainer from "../components/ChatContainer";
import SideBar from "../components/SideBar";
import RightSideBar from "../components/RightSideBar";
import { auth } from "../lib/auth";
import { apiFetch } from "../lib/api";
import { connectSocket } from "../lib/socket";
import {
  broadcastMessage,
  sendReaction,
  onRealtime,
  joinChatRoom,
  leaveChatRoom,
  conversationId,
} from "../lib/realtime";

const HomePage = () => {
  const [selectedChat, setSelectedChat] = useState(null);
  const [showInfo, setShowInfo] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [chatMessages, setChatMessages] = useState({});
  const me = auth.getUser();
  const joinedRoomRef = useRef(null);

  // Load users + connect socket
  useEffect(() => {
    const socket = connectSocket();

    apiFetch("/api/users")
      .then(({ users }) => setUsers(users))
      .catch(console.error);

    return () => {
      socket.off("chat:message");
      socket.off("presence:update");
      socket.off("chat:reactions");
    };
  }, []);

  // Real-time events
  useEffect(() => {
    const off = onRealtime((event) => {
      if (event.type === "NEW_MESSAGE") {
        const isMine = event.message.senderId === me?.id;

        setChatMessages((prev) => {
          const existing = prev[event.chatId] || [];

          // Remove optimistic temp messages when my own message echoes back
          const withoutTemp = isMine
            ? existing.filter(
                (m) => !(typeof m.id === "string" && m.id.startsWith("tmp-")),
              )
            : existing;

          // Deduplicate by server id
          if (withoutTemp.some((m) => m.id === event.message.id)) return prev;

          return {
            ...prev,
            [event.chatId]: [
              ...withoutTemp,
              {
                id: event.message.id,
                text: event.message.text || "",
                type: event.message.type || "text",
                image: event.message.image || "",
                sender: isMine ? "me" : "other",
                senderId: event.message.senderId,
                timestamp: event.message.timestamp,
                replyTo: event.message.replyTo || null,
                reactions: event.message.reactions || [],
              },
            ],
          };
        });
      } else if (event.type === "PRESENCE") {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === event.userId ? { ...u, online: event.online } : u,
          ),
        );
        setSelectedChat((prev) =>
          prev && prev.id === event.userId
            ? { ...prev, online: event.online }
            : prev,
        );
      } else if (event.type === "REACTIONS") {
        setChatMessages((prev) => {
          const list = prev[event.chatId] || [];
          const updated = list.map((m) => {
            if (m.id !== event.messageId) return m;
            const grouped = {};
            for (const r of event.reactions) {
              if (!grouped[r.emoji])
                grouped[r.emoji] = { emoji: r.emoji, count: 0, mine: false };
              grouped[r.emoji].count++;
              if (r.userId === me?.id) grouped[r.emoji].mine = true;
            }
            return { ...m, reactions: Object.values(grouped) };
          });
          return { ...prev, [event.chatId]: updated };
        });
      }
    });
    return off;
  }, [me?.id]);

  const handleSelectChat = useCallback(
    async (user) => {
      if (joinedRoomRef.current) leaveChatRoom(joinedRoomRef.current);

      setSelectedChat(user);
      const roomId = conversationId(me.id, String(user.id));
      joinedRoomRef.current = roomId;

      joinChatRoom(roomId);

      try {
        const { messages } = await apiFetch(`/api/messages?chatId=${roomId}`);
        setChatMessages((prev) => ({ ...prev, [roomId]: messages }));
      } catch (e) {
        console.error(e);
      }
    },
    [me?.id],
  );

  const currentRoomId =
    selectedChat && me ? conversationId(me.id, String(selectedChat.id)) : null;

  const handleSendMessage = useCallback(
    (payload) => {
      if (!selectedChat || !me) return;

      const roomId = conversationId(me.id, String(selectedChat.id));
      const existing = chatMessages[roomId] || [];

      let replyToObj = null;
      if (payload.replyTo) {
        const parent = existing.find((m) => m.id === payload.replyTo);
        if (parent) {
          replyToObj = {
            id: parent.id,
            text: parent.text,
            type: parent.type || "text",
            sender: parent.sender,
          };
        }
      }

      const tempMsg = {
        id: `tmp-${Date.now()}`,
        text: payload.text || "",
        type: payload.type || "text",
        image: payload.image || "",
        sender: "me",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        replyTo: replyToObj,
        reactions: [],
      };

      setChatMessages((prev) => ({
        ...prev,
        [roomId]: [...(prev[roomId] || []), tempMsg],
      }));

      broadcastMessage(roomId, payload);
    },
    [selectedChat, me?.id, chatMessages],
  );

  const handleReact = useCallback(
    (messageId, emoji) => {
      if (!currentRoomId) return;
      sendReaction(currentRoomId, messageId, emoji);
    },
    [currentRoomId],
  );

  return (
    <div className="w-full h-screen overflow-hidden">
      <div className="container mx-auto h-full p-4 md:p-8">
        <div className="h-full rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 bg-black/20 backdrop-blur-sm border border-white/10">
          <div className="md:col-span-3 h-full">
            <SideBar
              users={users}
              onSelectChat={handleSelectChat}
              selectedChatId={selectedChat?.id}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
          </div>
          <div
            className={`${showInfo && selectedChat ? "md:col-span-6" : "md:col-span-9"} h-full`}>
            <ChatContainer
              selectedChat={selectedChat}
              messages={currentRoomId ? chatMessages[currentRoomId] || [] : []}
              onSendMessage={handleSendMessage}
              onReact={handleReact}
              showInfo={showInfo}
              setShowInfo={setShowInfo}
            />
          </div>
          {showInfo && selectedChat && (
            <div className="md:col-span-3 h-full hidden md:block">
              <RightSideBar selectedChat={selectedChat} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
