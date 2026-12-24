export interface AuthUser {
  id: string;
  username: string;
  avatar: string;
  bio?: string;
  online?: boolean;
}

const TOKEN_KEY = "quickchat_token";
const USER_KEY = "quickchat_user";

export const auth = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
  },
  getUser(): AuthUser | null {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || "null");
    } catch {
      return null;
    }
  },
  setUser(user: AuthUser) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  updateLocalProfile(patch: Partial<AuthUser>) {
    const u = this.getUser();
    if (!u) return;
    this.setUser({ ...u, ...patch });
  },
  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  isAuthenticated(): boolean {
    return !!localStorage.getItem(TOKEN_KEY);
  },
};
