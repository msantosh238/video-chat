import { Info, Send, Smile, Image as ImageIcon, X, Reply } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";

const EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🔥", "🎉", "🙏"];
const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢"];

const ChatContainer = ({
  selectedChat,
  messages,
  onSendMessage,
  onReact,
  showInfo,
  setShowInfo,
}) => {
  const [newMessage, setNewMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [pendingImage, setPendingImage] = useState(null);
  const [activeReactionMsg, setActiveReactionMsg] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    setNewMessage("");
    setReplyingTo(null);
    setPendingImage(null);
    setShowEmojiPicker(false);
    setActiveReactionMsg(null);
  }, [selectedChat?.id]);

  const handleSend = () => {
    if (!newMessage.trim() && !pendingImage) return;

    const payload = {
      text: newMessage.trim(),
      type: pendingImage ? "image" : "text",
      image: pendingImage || "",
      replyTo: replyingTo?.id || "",
    };

    onSendMessage(payload);
    setNewMessage("");
    setPendingImage(null);
    setReplyingTo(null);
    setShowEmojiPicker(false);
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be under 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPendingImage(reader.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!selectedChat) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-400">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-purple-600/20 flex items-center justify-center text-4xl">
            💬
          </div>
          <h3 className="text-xl font-semibold mb-2 text-white">
            Welcome to QuickChat
          </h3>
          <p>Select a conversation to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-900/40 to-gray-800/40 backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center font-semibold text-white">
            {selectedChat.avatar}
          </div>
          <div>
            <p className="font-semibold text-white">{selectedChat.username}</p>
            <span
              className={`text-xs ${selectedChat.online ? "text-green-400" : "text-gray-400"}`}>
              {selectedChat.online ? "● Online" : "Offline"}
            </span>
          </div>
        </div>
        <button
          onClick={() => setShowInfo(!showInfo)}
          className="text-gray-300 hover:text-white transition-colors">
          <Info size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-purple-600 scrollbar-track-transparent">
        {messages.map((msg) => {
          const isMine = msg.sender === "me";
          return (
            <div
              key={msg.id}
              className={`flex ${isMine ? "justify-end" : "justify-start"} group`}>
              <div className="max-w-xs lg:max-w-md relative">
                {/* Reply preview */}
                {msg.replyTo && (
                  <div
                    className={`text-xs px-3 py-1 mb-1 rounded-lg border-l-2 border-purple-400 bg-white/5 text-gray-300 ${
                      isMine ? "ml-auto text-right" : ""
                    }`}>
                    <span className="opacity-70">Replying to:</span>{" "}
                    {msg.replyTo.type === "image"
                      ? "📷 Image"
                      : (msg.replyTo.text || "").slice(0, 50)}
                  </div>
                )}

                {/* Bubble */}
                <div
                  className={`px-4 py-2 rounded-2xl shadow-lg ${
                    isMine
                      ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-br-sm"
                      : "bg-white/10 text-white rounded-bl-sm backdrop-blur-sm"
                  }`}>
                  {msg.type === "image" && msg.image ? (
                    <img
                      src={msg.image}
                      alt="sent"
                      className="rounded-lg max-w-full max-h-64 object-cover"
                    />
                  ) : (
                    <p className="text-sm whitespace-pre-wrap break-words">
                      {msg.text}
                    </p>
                  )}
                </div>

                {/* Reactions */}
                {msg.reactions && msg.reactions.length > 0 && (
                  <div
                    className={`flex flex-wrap gap-1 mt-1 ${isMine ? "justify-end" : ""}`}>
                    {msg.reactions.map((r) => (
                      <button
                        key={r.emoji}
                        onClick={() => onReact(msg.id, r.emoji)}
                        className={`text-xs px-2 py-0.5 rounded-full border transition-all ${
                          r.mine
                            ? "bg-purple-600/40 border-purple-400 text-white"
                            : "bg-white/10 border-white/20 text-gray-300 hover:bg-white/20"
                        }`}>
                        {r.emoji} {r.count}
                      </button>
                    ))}
                  </div>
                )}

                {/* Timestamp + hover actions */}
                <div
                  className={`flex items-center gap-2 mt-1 px-2 ${isMine ? "justify-end" : ""}`}>
                  <p className="text-xs text-gray-400">{msg.timestamp}</p>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setReplyingTo(msg)}
                      className="text-gray-400 hover:text-white"
                      title="Reply">
                      <Reply size={14} />
                    </button>
                    <button
                      onClick={() =>
                        setActiveReactionMsg(
                          activeReactionMsg === msg.id ? null : msg.id,
                        )
                      }
                      className="text-gray-400 hover:text-white"
                      title="React">
                      <Smile size={14} />
                    </button>
                  </div>
                </div>

                {/* Reaction picker popover */}
                {activeReactionMsg === msg.id && (
                  <div
                    className={`absolute z-20 mt-1 bg-gray-800 border border-white/20 rounded-xl p-2 flex gap-1 shadow-xl ${
                      isMine ? "right-0" : "left-0"
                    }`}>
                    {QUICK_REACTIONS.map((e) => (
                      <button
                        key={e}
                        onClick={() => {
                          onReact(msg.id, e);
                          setActiveReactionMsg(null);
                        }}
                        className="text-lg hover:scale-125 transition-transform">
                        {e}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Reply bar + image preview */}
      {(replyingTo || pendingImage) && (
        <div className="px-4 py-2 bg-black/30 border-t border-white/10 flex items-center gap-3">
          {replyingTo && (
            <div className="flex-1 text-sm text-gray-300 border-l-2 border-purple-400 pl-3 truncate">
              <span className="opacity-70">Replying to:</span>{" "}
              {replyingTo.type === "image"
                ? "📷 Image"
                : (replyingTo.text || "").slice(0, 60)}
            </div>
          )}
          {pendingImage && (
            <div className="relative">
              <img
                src={pendingImage}
                alt="preview"
                className="h-12 w-12 object-cover rounded-lg"
              />
              <button
                onClick={() => setPendingImage(null)}
                className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5">
                <X size={12} className="text-white" />
              </button>
            </div>
          )}
          {replyingTo && (
            <button
              onClick={() => setReplyingTo(null)}
              className="text-gray-400 hover:text-white">
              <X size={18} />
            </button>
          )}
        </div>
      )}

      {/* Emoji picker */}
      {showEmojiPicker && (
        <div className="px-4 py-2 bg-black/30 border-t border-white/10 flex gap-2 flex-wrap">
          {EMOJIS.map((e) => (
            <button
              key={e}
              onClick={() => setNewMessage((prev) => prev + e)}
              className="text-xl hover:scale-125 transition-transform">
              {e}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <div className="flex items-center gap-2 p-4 border-t border-white/10 bg-black/20">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all"
          title="Send image">
          <ImageIcon size={20} />
        </button>
        <button
          onClick={() => setShowEmojiPicker((s) => !s)}
          className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all"
          title="Emoji">
          <Smile size={20} />
        </button>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={replyingTo ? "Type a reply..." : "Send a message"}
          className="flex-1 bg-white/10 outline-none px-4 py-3 text-sm placeholder-gray-400 rounded-xl text-white focus:bg-white/15 transition-all"
        />
        <button
          onClick={handleSend}
          disabled={!newMessage.trim() && !pendingImage}
          className="p-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg disabled:opacity-40">
          <Send size={20} className="text-white" />
        </button>
      </div>
    </div>
  );
};

export default ChatContainer;
