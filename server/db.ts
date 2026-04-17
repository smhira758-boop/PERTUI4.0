import Database from 'better-sqlite3';
import path from 'path';

const dbPath = process.env.DATABASE_PATH 
  ? path.resolve(process.env.DATABASE_PATH) 
  : path.resolve(process.cwd(), 'nextpath.db');
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    uid TEXT PRIMARY KEY,
    email TEXT,
    displayName TEXT,
    avatarMood TEXT DEFAULT 'happy',
    productivityScore INTEGER DEFAULT 50,
    studyStreak INTEGER DEFAULT 0,
    academicProgress INTEGER DEFAULT 0,
    skillsProgress INTEGER DEFAULT 0,
    hustleProgress INTEGER DEFAULT 0,
    examDate TEXT,
    avatar TEXT,
    password TEXT,
    notifications INTEGER DEFAULT 1,
    isPublic INTEGER DEFAULT 0,
    bio TEXT,
    primaryFocus TEXT
  );

  CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    userId TEXT,
    title TEXT,
    content TEXT,
    summary TEXT,
    createdAt TEXT,
    FOREIGN KEY(userId) REFERENCES users(uid)
  );

  CREATE TABLE IF NOT EXISTS flashcards (
    id TEXT PRIMARY KEY,
    noteId TEXT,
    userId TEXT,
    question TEXT,
    answer TEXT,
    FOREIGN KEY(noteId) REFERENCES notes(id),
    FOREIGN KEY(userId) REFERENCES users(uid)
  );

  CREATE TABLE IF NOT EXISTS quizzes (
    id TEXT PRIMARY KEY,
    noteId TEXT,
    userId TEXT,
    questions TEXT, -- JSON string
    score INTEGER,
    FOREIGN KEY(noteId) REFERENCES notes(id),
    FOREIGN KEY(userId) REFERENCES users(uid)
  );

  CREATE TABLE IF NOT EXISTS roadmaps (
    id TEXT PRIMARY KEY,
    userId TEXT,
    goal TEXT,
    description TEXT,
    phases TEXT, -- JSON string
    createdAt TEXT,
    FOREIGN KEY(userId) REFERENCES users(uid)
  );

  CREATE TABLE IF NOT EXISTS planner_tasks (
    id TEXT PRIMARY KEY,
    userId TEXT,
    text TEXT,
    completed INTEGER DEFAULT 0,
    type TEXT DEFAULT 'manual',
    createdAt TEXT,
    FOREIGN KEY(userId) REFERENCES users(uid)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    userId TEXT,
    title TEXT,
    message TEXT,
    type TEXT, -- 'info', 'warning', 'success'
    read INTEGER DEFAULT 0,
    createdAt TEXT,
    FOREIGN KEY(userId) REFERENCES users(uid)
  );
`);

// Migration: Add bio column if it doesn't exist
try {
  db.exec('ALTER TABLE users ADD COLUMN bio TEXT');
} catch (e) {}

try {
  db.exec('ALTER TABLE users ADD COLUMN primaryFocus TEXT');
} catch (e) {}

// Ensure notifications table exists
try {
  db.exec('ALTER TABLE planner_tasks ADD COLUMN category TEXT DEFAULT "academic"');
} catch (e) {}

try {
  db.exec('ALTER TABLE planner_tasks ADD COLUMN time TEXT');
} catch (e) {}

try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      userId TEXT,
      title TEXT,
      message TEXT,
      type TEXT,
      read INTEGER DEFAULT 0,
      createdAt TEXT,
      FOREIGN KEY(userId) REFERENCES users(uid)
    )
  `);
} catch (e) {}

export default db;
