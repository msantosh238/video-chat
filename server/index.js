import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import db from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

const app = express();
const httpServer = createServer(app);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10mb" }));

// =====================
// helpers
// =====================

const onlineUsers = new Map(); // userId -> Set<socketId>

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "No token" });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

function publicUser(row) {
  return {
    id: row.id,
    username: row.username,
    avatar: row.avatar,
    bio: row.bio || "",
    online: onlineUsers.has(row.id),
  };
}

function mapMessageRow(r, myId) {
  const reactions = db
    .prepare("SELECT emoji, user_id FROM reactions WHERE message_id = ?")
    .all(r.id);

  const grouped = {};
  for (const { emoji, user_id } of reactions) {
    if (!grouped[emoji]) grouped[emoji] = { emoji, count: 0, mine: false };
    grouped[emoji].count++;
    if (user_id === myId) grouped[emoji].mine = true;
  }

  let replyTo = null;
  if (r.reply_to) {
    const parent = db
      .prepare("SELECT id, text, type, sender_id FROM messages WHERE id = ?")
      .get(r.reply_to);
    if (parent) {
      replyTo = {
        id: parent.id,
        text: parent.text,
        type: parent.type || "text",
        sender: parent.sender_id === myId ? "me" : "other",
      };
    }
  }

  return {
    id: r.id,
    text: r.text || "",
    type: r.type || "text",
    image: r.image || "",
    sender: r.sender_id === myId ? "me" : "other",
    senderId: r.sender_id,
    timestamp: r.timestamp,
    replyTo,
    reactions: Object.values(grouped),
  };
}

// =====================
// auth routes
// =====================

app.post("/api/auth/register", (req, res) => {
  const { username, password } = req.body || {};
  if (!username?.trim() || !password || password.length < 4) {
    return res
      .status(400)
      .json({ error: "Username and password (min 4 chars) required" });
  }
  const name = username.trim();
  const existing = db
    .prepare("SELECT id FROM users WHERE username = ?")
    .get(name);
  if (existing)
    return res.status(409).json({ error: "Username already taken" });

  const id = crypto.randomUUID();
  const hash = bcrypt.hashSync(password, 10);
  const avatar = name.slice(0, 2).toUpperCase();

  db.prepare(
    "INSERT INTO users (id, username, password, avatar, created_at) VALUES (?, ?, ?, ?, ?)",
  ).run(id, name, hash, avatar, Date.now());

  const token = jwt.sign({ userId: id }, JWT_SECRET, { expiresIn: "7d" });
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
  res.json({ token, user: publicUser(row) });
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username?.trim() || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }
  const row = db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username.trim());
  if (!row || !bcrypt.compareSync(password, row.password)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign({ userId: row.id }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: publicUser(row) });
});

app.get("/api/auth/me", authMiddleware, (req, res) => {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(req.userId);
  if (!row) return res.status(404).json({ error: "User not found" });
  res.json({ user: publicUser(row) });
});

app.patch("/api/users/me", authMiddleware, (req, res) => {
  const { bio } = req.body || {};
  db.prepare("UPDATE users SET bio = ? WHERE id = ?").run(
    bio ?? "",
    req.userId,
  );
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(req.userId);
  res.json({ user: publicUser(row) });
});

// =====================
// users
// =====================

app.get("/api/users", authMiddleware, (req, res) => {
  const rows = db
    .prepare("SELECT * FROM users WHERE id != ? ORDER BY username")
    .all(req.userId);
  res.json({ users: rows.map(publicUser) });
});

// =====================
// messages
// =====================

app.get("/api/messages", authMiddleware, (req, res) => {
  const chatId = req.query.chatId;
  if (!chatId) return res.status(400).json({ error: "chatId required" });
  const rows = db
    .prepare("SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at ASC")
    .all(String(chatId));
  res.json({ messages: rows.map((r) => mapMessageRow(r, req.userId)) });
});

// =====================
// Socket.IO
// =====================

const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:4173"],
    credentials: true,
  },
  maxHttpBufferSize: 8e6, // 8MB for base64 images
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error("No token"));
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    socket.userId = payload.userId;
    next();
  } catch {
    next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.userId;

  // Join all conversation rooms involving this user
  const otherUsers = db
    .prepare("SELECT id FROM users WHERE id != ?")
    .all(userId);
  for (const u of otherUsers) {
    const roomId = [userId, u.id].sort().join("__");
    socket.join(`chat:${roomId}`);
  }

  // Presence
  if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
  onlineUsers.get(userId).add(socket.id);
  io.emit("presence:update", { userId, online: true });

  socket.on("chat:join", (chatId) => {
    socket.join(`chat:${chatId}`);
  });

  socket.on("chat:leave", (chatId) => {
    socket.leave(`chat:${chatId}`);
  });

  socket.on(
    "chat:send",
    ({ chatId, text, type = "text", image = "", replyTo = "" }, callback) => {
      if (!chatId) return;
      if (type === "text" && !text?.trim()) return;
      if (type === "image" && !image) return;

      const key = String(chatId);
      const msg = {
        id: crypto.randomUUID(),
        text: text?.trim() || "",
        type,
        image,
        replyTo: replyTo || "",
        senderId: userId,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        createdAt: Date.now(),
      };

      db.prepare(
        `INSERT INTO messages (id, chat_id, sender_id, text, type, image, reply_to, timestamp, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        msg.id,
        key,
        msg.senderId,
        msg.text,
        msg.type,
        msg.image,
        msg.replyTo,
        msg.timestamp,
        msg.createdAt,
      );

      const row = db.prepare("SELECT * FROM messages WHERE id = ?").get(msg.id);
      const full = mapMessageRow(row, userId);

      io.to(`chat:${key}`).emit("chat:message", { chatId: key, message: full });
      if (typeof callback === "function") callback({ ok: true, id: msg.id });
    },
  );

  socket.on("chat:react", ({ messageId, chatId, emoji }) => {
    if (!messageId || !emoji || !chatId) return;

    const existing = db
      .prepare(
        "SELECT 1 FROM reactions WHERE message_id = ? AND user_id = ? AND emoji = ?",
      )
      .get(messageId, userId, emoji);

    if (existing) {
      db.prepare(
        "DELETE FROM reactions WHERE message_id = ? AND user_id = ? AND emoji = ?",
      ).run(messageId, userId, emoji);
    } else {
      db.prepare(
        "INSERT INTO reactions (message_id, user_id, emoji) VALUES (?, ?, ?)",
      ).run(messageId, userId, emoji);
    }

    const rows = db
      .prepare("SELECT emoji, user_id FROM reactions WHERE message_id = ?")
      .all(messageId);

    io.to(`chat:${chatId}`).emit("chat:reactions", {
      chatId,
      messageId,
      reactions: rows.map((r) => ({ emoji: r.emoji, userId: r.user_id })),
    });
  });

  socket.on("disconnect", () => {
    const set = onlineUsers.get(userId);
    if (set) {
      set.delete(socket.id);
      if (set.size === 0) {
        onlineUsers.delete(userId);
        io.emit("presence:update", { userId, online: false });
      }
    }
  });
});

// =====================
// production static
// =====================

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../dist/client")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../dist/client/index.html"));
  });
}

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
