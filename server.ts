import express from "express";
import path from "path";
import Database from "better-sqlite3";
import cors from "cors";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new Database("student_grade_tracker.db", { verbose: console.log });

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS classes(
      class_id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_name VARCHAR(100) NOT NULL,
      section VARCHAR(10),
      academic_year VARCHAR(20),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS students(
      student_id INTEGER PRIMARY KEY AUTOINCREMENT,
      admission_no VARCHAR(30) UNIQUE,
      first_name VARCHAR(50),
      last_name VARCHAR(50),
      gender VARCHAR(10),
      dob DATE,
      email VARCHAR(100),
      phone VARCHAR(20),
      address TEXT,
      class_id INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(class_id) REFERENCES classes(class_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS subjects(
      subject_id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_code VARCHAR(20) UNIQUE,
      subject_name VARCHAR(100),
      max_marks INT DEFAULT 100,
      pass_marks INT DEFAULT 35,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS grades(
      grade_id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INT,
      subject_id INT,
      exam_name VARCHAR(50),
      marks DECIMAL(5,2),
      grade VARCHAR(5),
      remarks VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(student_id) REFERENCES students(student_id) ON DELETE CASCADE,
      FOREIGN KEY(subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS users(
      user_id INTEGER PRIMARY KEY AUTOINCREMENT,
      username VARCHAR(50) UNIQUE,
      password VARCHAR(255),
      role VARCHAR(20),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`);

// --- API ROUTES ---

// Classes
app.get("/api/classes", (req, res) => {
  const classes = db.prepare("SELECT * FROM classes").all();
  res.json(classes);
});

app.post("/api/classes", (req, res) => {
  const { class_name, section, academic_year } = req.body;
  const stmt = db.prepare("INSERT INTO classes (class_name, section, academic_year) VALUES (?, ?, ?)");
  const info = stmt.run(class_name, section, academic_year);
  res.json({ class_id: info.lastInsertRowid, ...req.body });
});

app.put("/api/classes/:id", (req, res) => {
  const { class_name, section, academic_year } = req.body;
  const stmt = db.prepare("UPDATE classes SET class_name = ?, section = ?, academic_year = ? WHERE class_id = ?");
  stmt.run(class_name, section, academic_year, req.params.id);
  res.json({ success: true });
});

app.delete("/api/classes/:id", (req, res) => {
  const stmt = db.prepare("DELETE FROM classes WHERE class_id = ?");
  stmt.run(req.params.id);
  res.json({ success: true });
});

// Students
app.get("/api/students", (req, res) => {
  const students = db.prepare("SELECT * FROM students").all();
  res.json(students);
});

app.post("/api/students", (req, res) => {
  const { admission_no, first_name, last_name, gender, dob, email, phone, address, class_id } = req.body;
  const stmt = db.prepare("INSERT INTO students (admission_no, first_name, last_name, gender, dob, email, phone, address, class_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
  try {
    const info = stmt.run(admission_no, first_name, last_name, gender, dob, email, phone, address, class_id);
    res.json({ student_id: info.lastInsertRowid, ...req.body });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/students/:id", (req, res) => {
  const { admission_no, first_name, last_name, gender, dob, email, phone, address, class_id } = req.body;
  const stmt = db.prepare("UPDATE students SET admission_no = ?, first_name = ?, last_name = ?, gender = ?, dob = ?, email = ?, phone = ?, address = ?, class_id = ? WHERE student_id = ?");
  stmt.run(admission_no, first_name, last_name, gender, dob, email, phone, address, class_id, req.params.id);
  res.json({ success: true });
});

app.delete("/api/students/:id", (req, res) => {
  const stmt = db.prepare("DELETE FROM students WHERE student_id = ?");
  stmt.run(req.params.id);
  res.json({ success: true });
});

// Subjects
app.get("/api/subjects", (req, res) => {
  const subjects = db.prepare("SELECT * FROM subjects").all();
  res.json(subjects);
});

app.post("/api/subjects", (req, res) => {
  const { subject_code, subject_name, max_marks, pass_marks } = req.body;
  const stmt = db.prepare("INSERT INTO subjects (subject_code, subject_name, max_marks, pass_marks) VALUES (?, ?, ?, ?)");
  try {
    const info = stmt.run(subject_code, subject_name, max_marks, pass_marks);
    res.json({ subject_id: info.lastInsertRowid, ...req.body });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/subjects/:id", (req, res) => {
  const { subject_code, subject_name, max_marks, pass_marks } = req.body;
  const stmt = db.prepare("UPDATE subjects SET subject_code = ?, subject_name = ?, max_marks = ?, pass_marks = ? WHERE subject_id = ?");
  stmt.run(subject_code, subject_name, max_marks, pass_marks, req.params.id);
  res.json({ success: true });
});

app.delete("/api/subjects/:id", (req, res) => {
  const stmt = db.prepare("DELETE FROM subjects WHERE subject_id = ?");
  stmt.run(req.params.id);
  res.json({ success: true });
});

// Grades
app.get("/api/grades", (req, res) => {
  const grades = db.prepare("SELECT * FROM grades").all();
  res.json(grades);
});

app.post("/api/grades", (req, res) => {
  const { student_id, subject_id, exam_name, marks, grade, remarks } = req.body;
  const stmt = db.prepare("INSERT INTO grades (student_id, subject_id, exam_name, marks, grade, remarks) VALUES (?, ?, ?, ?, ?, ?)");
  const info = stmt.run(student_id, subject_id, exam_name, marks, grade, remarks);
  res.json({ grade_id: info.lastInsertRowid, ...req.body });
});

app.put("/api/grades/:id", (req, res) => {
  const { marks, grade, remarks } = req.body;
  const stmt = db.prepare("UPDATE grades SET marks = ?, grade = ?, remarks = ? WHERE grade_id = ?");
  stmt.run(marks, grade, remarks, req.params.id);
  res.json({ success: true });
});

app.delete("/api/grades/:id", (req, res) => {
  const stmt = db.prepare("DELETE FROM grades WHERE grade_id = ?");
  stmt.run(req.params.id);
  res.json({ success: true });
});


// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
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
