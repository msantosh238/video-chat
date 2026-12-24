import { Menu, Search } from "lucide-react";
import React from "react";

const SideBar = ({
  users,
  onSelectChat,
  selectedChatId,
  searchQuery,
  setSearchQuery,
}) => {
  const filteredUsers = users.filter((user) =>
    (user.username || "").toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-900/60 to-gray-800/60 text-white backdrop-blur-xl border-r border-white/10">
      <div className="p-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-2 text-lg font-semibold">
          <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
            💬
          </div>
          <span>QuickChat</span>
        </div>
        <button className="text-gray-300 hover:text-white">
          <Menu size={20} />
        </button>
      </div>

      <div className="px-4 py-3">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search User..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white/10 text-sm outline-none placeholder-gray-400 focus:bg-white/15 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-600 scrollbar-track-transparent">
        {filteredUsers.map((user) => (
          <div
            key={user.id}
            onClick={() => onSelectChat(user)}
            className={`flex items-center gap-3 px-4 py-3 hover:bg-white/10 cursor-pointer transition-all mx-2 mb-1 rounded-xl ${
              selectedChatId === user.id ? "bg-white/15" : ""
            }`}>
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center font-semibold">
                {user.avatar}
              </div>
              {user.online && (
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-gray-900" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{user.username}</p>
              <p
                className={`text-xs ${user.online ? "text-green-400" : "text-gray-400"}`}>
                {user.online ? "Online" : "Offline"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SideBar;
