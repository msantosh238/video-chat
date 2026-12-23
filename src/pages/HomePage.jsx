
import React, { useState } from 'react';
import ChatContainer from '../components/ChatContainer';
import SideBar from '../components/SideBar';
import RightSideBar from '../components/RightSideBar';

const initialMessages = {
  2: [
    { id: 1, text: "Hey! How are you?", sender: "other", timestamp: "10:30 AM" },
    { id: 2, text: "I'm doing great! Thanks for asking", sender: "me", timestamp: "10:32 AM" },
    { id: 3, text: "What are you up to today?", sender: "other", timestamp: "10:33 AM" },
    { id: 4, text: "Just working on some projects", sender: "me", timestamp: "10:35 AM" },
    { id: 5, text: "hi", sender: "me", timestamp: "10:42 AM" },
  ],
  1: [
    { id: 1, text: "Hello there!", sender: "other", timestamp: "Yesterday" },
  ],
  3: [
    { id: 1, text: "Can we meet tomorrow?", sender: "other", timestamp: "2 days ago" },
    { id: 2, text: "Sure, what time works for you?", sender: "me", timestamp: "2 days ago" },
  ],
};
const HomePage = () => {
  const [selectedChat, setSelectedChat] = useState(null);
  const [showInfo, setShowInfo] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [chatMessages, setChatMessages] = useState(initialMessages);

  const handleSelectChat = (user) => {
    setSelectedChat(user);
    if (!chatMessages[user.id]) {
      setChatMessages(prev => ({
        ...prev,
        [user.id]: []
      }));
    }
  };

  const handleSendMessage = (text) => {
    if (!selectedChat) return;

    const newMsg = {
      id: Date.now(),
      text,
      sender: 'me',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => ({
      ...prev,
      [selectedChat.id]: [...(prev[selectedChat.id] || []), newMsg]
    }));
  };

  return (
    <div className="w-full h-screen  overflow-hidden">
      <div className="container mx-auto h-full p-4 md:p-8">
        <div className="h-full rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 bg-black/20 backdrop-blur-sm border border-white/10">
          <div className="md:col-span-3 h-full">
            <SideBar 
              onSelectChat={handleSelectChat}
              selectedChatId={selectedChat?.id}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
          </div>
          <div className={`${showInfo && selectedChat ? 'md:col-span-6' : 'md:col-span-9'} h-full`}>
            <ChatContainer 
              selectedChat={selectedChat}
              messages={selectedChat ? (chatMessages[selectedChat.id] || []) : []}
              onSendMessage={handleSendMessage}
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