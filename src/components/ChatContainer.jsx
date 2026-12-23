  
import { Info, Send } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
  const ChatContainer = ({ selectedChat, messages, onSendMessage, showInfo, setShowInfo }) => {
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (newMessage.trim()) {
      onSendMessage(newMessage);
      setNewMessage('');
    }
  };

  if (!selectedChat) {
    return (
      <div className="flex items-center justify-center h-full ">
        <div className="text-center text-gray-400">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-purple-600/20 flex items-center justify-center">
            💬
          </div>
          <h3 className="text-xl font-semibold mb-2 text-white">Welcome to QuickChat</h3>
          <p>Select a conversation to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-900/40 to-gray-800/40 backdrop-blur-xl">
      <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center font-semibold text-white">
            {selectedChat.avatar}
          </div>
          <div>
            <p className="font-semibold text-white">{selectedChat.name}</p>
            <span className={`text-xs ${selectedChat.status === "Online" ? "text-green-400" : "text-gray-400"}`}>
              {selectedChat.status === "Online" ? "● Online" : "Offline"}
            </span>
          </div>
        </div>
        <button 
          onClick={() => setShowInfo(!showInfo)}
          className="text-gray-300 hover:text-white transition-colors"
        >
          <Info size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-purple-600 scrollbar-track-transparent">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-xs lg:max-w-md`}>
              <div
                className={`px-4 py-2 rounded-2xl shadow-lg ${
                  msg.sender === 'me'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-br-sm'
                    : 'bg-white/10 text-white rounded-bl-sm backdrop-blur-sm'
                }`}
              >
                <p className="text-sm">{msg.text}</p>
              </div>
              <p className="text-xs text-gray-400 mt-1 px-2">{msg.timestamp}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex items-center gap-2 p-4 border-t border-white/10 bg-black/20">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Send a message"
          className="flex-1 bg-white/10 outline-none px-4 py-3 text-sm placeholder-gray-400 rounded-xl text-white focus:bg-white/15 transition-all"
        />
        <button
          onClick={handleSend}
          className="p-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg"
        >
          <Send size={20} className="text-white" />
        </button>
      </div>
    </div>
  );
};

export default ChatContainer;