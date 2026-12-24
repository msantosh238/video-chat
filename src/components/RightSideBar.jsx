import React from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../lib/auth'

const RightSideBar = ({ selectedChat }) => {
  const navigate = useNavigate()

  if (!selectedChat) return null

  const handleLogout = () => {
    auth.logout()
    navigate('/login')
  }

  return (
    <div className="flex flex-col h-full text-white backdrop-blur-xl border-l border-white/10">
      <div className="p-6">
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-3xl font-bold mb-4 shadow-xl">
            {selectedChat.avatar}
          </div>
          <p className="font-semibold text-xl mb-1">{selectedChat.name}</p>
          <p className={`text-sm mb-2 ${selectedChat.status === 'Online' ? 'text-green-400' : 'text-gray-400'}`}>
            {selectedChat.status === 'Online' ? '● Online' : 'Offline'}
          </p>
          {selectedChat.bio && (
            <p className="text-sm text-gray-400 text-center mt-2">{selectedChat.bio}</p>
          )}
        </div>

        <div className="mt-8">
          <p className="text-sm font-semibold mb-3">Media</p>
          <div className="text-gray-400 text-sm bg-white/5 rounded-xl p-4 text-center">
            No media shared yet
          </div>
        </div>
      </div>

      <div className="mt-auto p-6">
        <button
          onClick={handleLogout}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-3 rounded-xl font-semibold transition-all shadow-lg"
        >
          Logout
        </button>
      </div>
    </div>
  )
}

export default RightSideBar