export interface ChatMessage {
  id: string | number;
  text: string;
  sender: "me" | "other";
  timestamp: string;
}

export interface ChatUser {
  id: string | number;
  name: string;
  status: string;
  avatar: string;
  bio?: string;
}

const MSG_KEY = "quickchat_messages";
const USERS_KEY = "quickchat_users";

export const storage = {
  // ---- messages ----
  getAllMessages(): Record<string, ChatMessage[]> {
    try {
      return JSON.parse(localStorage.getItem(MSG_KEY) || "{}");
    } catch {
      return {};
    }
  },
  getMessages(chatId: string | number): ChatMessage[] {
    const all = this.getAllMessages();
    return all[String(chatId)] || [];
  },
  saveMessage(chatId: string | number, msg: ChatMessage) {
    const all = this.getAllMessages();
    const key = String(chatId);
    all[key] = [...(all[key] || []), msg];
    localStorage.setItem(MSG_KEY, JSON.stringify(all));
  },

  // ---- users ----
  getUsers(): ChatUser[] {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    } catch {
      return [];
    }
  },
  saveUsers(users: ChatUser[]) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },
  seedUsersIfEmpty(users: ChatUser[]) {
    if (this.getUsers().length === 0) {
      this.saveUsers(users);
    }
  },
};
