import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import db from "./server/db";
import multer from "multer";
import fs from "fs";
import bcrypt from "bcryptjs";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");
const nodemailer = require("nodemailer");

const upload = multer({ dest: "uploads/" });

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

  app.use(express.json());

  // Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Auth Routes
  app.post("/api/v1/signup", async (req, res) => {
    const { fullname, email, password } = req.body;
    
    if (!fullname || !email || !password) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const uid = Math.random().toString(36).substr(2, 9);
      
      const stmt = db.prepare(`
        INSERT INTO users (uid, email, displayName, password) 
        VALUES (?, ?, ?, ?)
      `);
      stmt.run(uid, email, fullname, hashedPassword);
      
      return res.json({ uid, email, displayName: fullname });
    } catch (error) {
      console.error("Signup error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/v1/login", async (req, res) => {
    const { email, password } = req.body;
    
    try {
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
      if (!user) {
        return res.status(400).json({ error: "Email not registered" });
      }

      if (!user.password) {
        return res.status(400).json({ error: "Use Google login for this account" });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(400).json({ error: "Wrong email or password" });
      }

      res.json({ uid: user.uid, email: user.email, displayName: user.displayName });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // User Routes
  app.get("/api/user/:uid", (req, res) => {
    const user = db.prepare('SELECT * FROM users WHERE uid = ?').get(req.params.uid);
    res.json(user || null);
  });

  app.post("/api/user", (req, res) => {
    const { uid, email, displayName } = req.body;
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO users (uid, email, displayName) 
      VALUES (?, ?, ?)
    `);
    stmt.run(uid, email, displayName);
    res.json({ success: true });
  });

  app.patch("/api/user/:uid", (req, res) => {
    const { name, avatar, avatarMood, bio, primaryFocus, academicProgress, skillsProgress, hustleProgress, examDate, notifications, isPublic } = req.body;
    const stmt = db.prepare(`
      UPDATE users 
      SET displayName = COALESCE(?, displayName),
          avatar = COALESCE(?, avatar),
          avatarMood = COALESCE(?, avatarMood),
          bio = COALESCE(?, bio),
          primaryFocus = COALESCE(?, primaryFocus),
          academicProgress = COALESCE(?, academicProgress),
          skillsProgress = COALESCE(?, skillsProgress),
          hustleProgress = COALESCE(?, hustleProgress),
          examDate = COALESCE(?, examDate),
          notifications = COALESCE(?, notifications),
          isPublic = COALESCE(?, isPublic)
      WHERE uid = ?
    `);
    stmt.run(
      name, 
      avatar, 
      avatarMood, 
      bio, 
      primaryFocus,
      academicProgress, 
      skillsProgress, 
      hustleProgress, 
      examDate, 
      notifications !== undefined ? (notifications ? 1 : 0) : null, 
      isPublic !== undefined ? (isPublic ? 1 : 0) : null, 
      req.params.uid
    );
    res.json({ success: true });
  });

  app.post("/api/extract-pdf", upload.single("pdf"), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    try {
      const dataBuffer = fs.readFileSync(req.file.path);
      const data = await pdf(dataBuffer);
      
      // Clean up the uploaded file
      fs.unlinkSync(req.file.path);
      
      res.json({ text: data.text });
    } catch (error) {
      console.error("PDF extraction error:", error);
      res.status(500).json({ error: "Failed to extract text from PDF" });
    }
  });

  app.get("/api/notes/:uid", (req, res) => {
    const notes = db.prepare('SELECT * FROM notes WHERE userId = ? ORDER BY createdAt DESC').all(req.params.uid);
    res.json(notes);
  });

  app.post("/api/notes", (req, res) => {
    const { id, userId, title, content, summary, createdAt } = req.body;
    const stmt = db.prepare(`
      INSERT INTO notes (id, userId, title, content, summary, createdAt) 
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmt.run(id, userId, title, content, summary, createdAt);
    res.json({ success: true });
  });

  app.delete("/api/notes/:id", (req, res) => {
    const deleteNote = db.transaction((noteId) => {
      // Delete children first
      db.prepare('DELETE FROM flashcards WHERE noteId = ?').run(noteId);
      db.prepare('DELETE FROM quizzes WHERE noteId = ?').run(noteId);
      // Then delete parent
      db.prepare('DELETE FROM notes WHERE id = ?').run(noteId);
    });

    try {
      deleteNote(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Delete note failed:', error);
      res.status(500).json({ error: 'Failed to delete note' });
    }
  });

  app.post("/api/flashcards", (req, res) => {
    const { flashcards } = req.body; 
    if (!flashcards || !Array.isArray(flashcards) || flashcards.length === 0) {
      return res.json({ success: true, message: "No flashcards to save" });
    }

    try {
      const stmt = db.prepare(`
        INSERT INTO flashcards (id, noteId, userId, question, answer) 
        VALUES (?, ?, ?, ?, ?)
      `);
      
      const insertMany = db.transaction((cards) => {
        for (const card of cards) stmt.run(card.id, card.noteId, card.userId, card.question, card.answer);
      });
      
      insertMany(flashcards);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to save flashcards:", error);
      res.status(500).json({ error: "Failed to save flashcards" });
    }
  });

  app.post("/api/quizzes", (req, res) => {
    try {
      const { id, noteId, userId, questions, score } = req.body;
      if (!questions || !Array.isArray(questions)) {
        return res.status(400).json({ error: "Invalid quiz data" });
      }

      const stmt = db.prepare(`
        INSERT INTO quizzes (id, noteId, userId, questions, score) 
        VALUES (?, ?, ?, ?, ?)
      `);
      stmt.run(id, noteId, userId, JSON.stringify(questions), score);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to save quiz:", error);
      res.status(500).json({ error: "Failed to save quiz" });
    }
  });

  app.get("/api/flashcards/:uid", (req, res) => {
    try {
      const flashcards = db.prepare('SELECT * FROM flashcards WHERE userId = ?').all(req.params.uid);
      res.json(flashcards);
    } catch (error) {
      console.error("Failed to fetch flashcards:", error);
      res.status(500).json({ error: "Failed to fetch flashcards" });
    }
  });

  app.get("/api/quizzes/:uid", (req, res) => {
    try {
      const quizzes = db.prepare('SELECT * FROM quizzes WHERE userId = ?').all(req.params.uid) as any[];
      // Parse questions JSON
      const parsedQuizzes = quizzes.map(q => ({
        ...q,
        questions: q.questions ? JSON.parse(q.questions as string) : []
      }));
      res.json(parsedQuizzes);
    } catch (error) {
      console.error("Failed to fetch quizzes:", error);
      res.status(500).json({ error: "Failed to fetch quizzes" });
    }
  });

  app.patch("/api/quizzes/:id/score", (req, res) => {
    const { score } = req.body;
    const stmt = db.prepare('UPDATE quizzes SET score = MAX(score, ?) WHERE id = ?');
    stmt.run(score, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/stats/:uid", (req, res) => {
    const noteCount = db.prepare('SELECT COUNT(*) as count FROM notes WHERE userId = ?').get(req.params.uid) as { count: number };
    const quizCount = db.prepare('SELECT COUNT(*) as count FROM quizzes WHERE userId = ?').get(req.params.uid) as { count: number };
    const flashcardCount = db.prepare('SELECT COUNT(*) as count FROM flashcards WHERE userId = ?').get(req.params.uid) as { count: number };
    const roadmap = db.prepare('SELECT * FROM roadmaps WHERE userId = ? ORDER BY createdAt DESC LIMIT 1').get(req.params.uid) as any;
    const tasks = db.prepare('SELECT * FROM planner_tasks WHERE userId = ?').all(req.params.uid) as any[];
    const user = db.prepare('SELECT studyStreak FROM users WHERE uid = ?').get(req.params.uid) as { studyStreak: number };
    
    // Calculate dynamic productivity score
    const streakBonus = Math.min(25, (user?.studyStreak || 0) * 5);
    const noteBonus = Math.min(20, noteCount.count * 2);
    const quizBonus = Math.min(25, quizCount.count * 5);
    const flashcardBonus = Math.min(10, flashcardCount.count * 1);
    
    const completedTasks = tasks.filter(t => t.completed).length;
    const taskBonus = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 30) : 0;
    
    const productivityScore = Math.min(100, streakBonus + noteBonus + quizBonus + flashcardBonus + taskBonus);

    res.json({
      notes: noteCount.count,
      quizzes: quizCount.count,
      flashcards: flashcardCount.count,
      roadmap: roadmap ? JSON.parse(roadmap.phases) : null,
      tasks: tasks,
      productivityScore: productivityScore
    });
  });

  app.post("/api/roadmaps", (req, res) => {
    const { id, userId, goal, description, phases } = req.body;
    const stmt = db.prepare(`
      INSERT INTO roadmaps (id, userId, goal, description, phases, createdAt) 
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmt.run(id, userId, goal, description, JSON.stringify(phases), new Date().toISOString());
    res.json({ success: true });
  });

  app.get("/api/planner/:uid", (req, res) => {
    const tasks = db.prepare('SELECT * FROM planner_tasks WHERE userId = ?').all(req.params.uid);
    res.json(tasks);
  });

  app.post("/api/planner", (req, res) => {
    const { id, userId, text, completed, type, category, time } = req.body;
    const stmt = db.prepare(`
      INSERT INTO planner_tasks (id, userId, text, completed, type, category, time, createdAt) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(id, userId, text, completed ? 1 : 0, type, category || 'academic', time || null, new Date().toISOString());
    res.json({ success: true });
  });

  app.patch("/api/planner/:id", (req, res) => {
    const { completed } = req.body;
    const stmt = db.prepare('UPDATE planner_tasks SET completed = ? WHERE id = ?');
    stmt.run(completed ? 1 : 0, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/planner/:id", (req, res) => {
    const stmt = db.prepare('DELETE FROM planner_tasks WHERE id = ?');
    stmt.run(req.params.id);
    res.json({ success: true });
  });

  // Notifications
  app.get('/api/notifications/:uid', (req, res) => {
    try {
      const { uid } = req.params;
      const notifications = db.prepare('SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC').all(uid);
      res.json(notifications);
    } catch (error) {
      console.error('Fetch notifications failed:', error);
      res.status(500).json({ error: 'Failed to fetch notifications' });
    }
  });

  app.patch('/api/notifications/:id', (req, res) => {
    try {
      const { id } = req.params;
      const { read } = req.body;
      db.prepare('UPDATE notifications SET read = ? WHERE id = ?').run(read ? 1 : 0, id);
      res.json({ success: true });
    } catch (error) {
      console.error('Update notification failed:', error);
      res.status(500).json({ error: 'Failed to update notification' });
    }
  });

  app.post('/api/notifications', (req, res) => {
    try {
      const { id, userId, title, message, type } = req.body;
      db.prepare('INSERT INTO notifications (id, userId, title, message, type, createdAt) VALUES (?, ?, ?, ?, ?, ?)')
        .run(id, userId, title, message, type, new Date().toISOString());
      res.json({ success: true });
    } catch (error) {
      console.error('Create notification failed:', error);
      res.status(500).json({ error: 'Failed to create notification' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
