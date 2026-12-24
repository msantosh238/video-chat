import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../lib/auth";
import { apiFetch } from "../lib/api";
import { disconnectSocket } from "../lib/socket";

const ProfilePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(auth.getUser());
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(user?.bio || "");
  const [saving, setSaving] = useState(false);

  if (!user) {
    navigate("/login");
    return null;
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      const { user: updated } = await apiFetch("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({ bio }),
      });
      auth.updateLocalProfile(updated);
      setUser((prev) => ({ ...prev, ...updated }));
      setEditing(false);
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    disconnectSocket();
    auth.logout();
    navigate("/login");
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md p-8 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl text-white">
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-3xl font-bold mb-4">
            {user.avatar}
          </div>
          <h2 className="text-2xl font-bold">{user.username}</h2>
        </div>

        <div className="mt-8">
          <label className="block text-sm mb-2 text-white/80">Bio</label>
          {editing ? (
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          ) : (
            <p className="px-4 py-3 rounded-xl bg-white/10 text-white/90 min-h-[48px]">
              {user.bio || "No bio yet"}
            </p>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          {editing ? (
            <>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 font-semibold disabled:opacity-50">
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                onClick={() => {
                  setEditing(false);
                  setBio(user.bio || "");
                }}
                className="flex-1 py-3 rounded-xl bg-white/10 font-semibold">
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setEditing(true)}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 font-semibold">
                Edit Profile
              </button>
              <button
                onClick={() => navigate("/")}
                className="flex-1 py-3 rounded-xl bg-white/10 font-semibold">
                Back to Chat
              </button>
            </>
          )}
        </div>

        <button
          onClick={handleLogout}
          className="w-full mt-4 py-3 rounded-xl bg-red-500/70 hover:bg-red-500 font-semibold">
          Logout
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;
