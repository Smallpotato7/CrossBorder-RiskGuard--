import db from './database.js';

// Create Users table
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    fullName TEXT,
    company TEXT,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  )
`);

// Create Projects table
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL,
    region TEXT NOT NULL,
    budget REAL NOT NULL,
    spent REAL DEFAULT 0,
    riskScore REAL DEFAULT 0,
    riskLevel TEXT DEFAULT 'Low',
    lastUpdated TEXT NOT NULL,
    category TEXT NOT NULL,
    manager TEXT,
    startDate TEXT NOT NULL,
    contractId TEXT,
    localLaws TEXT,
    settlementMethod TEXT,
    complianceCert TEXT,
    userId TEXT,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (userId) REFERENCES users(id)
  )
`);

// Create Risk Alerts table
db.exec(`
  CREATE TABLE IF NOT EXISTS risk_alerts (
    id TEXT PRIMARY KEY,
    projectId TEXT NOT NULL,
    projectName TEXT NOT NULL,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    severity TEXT NOT NULL,
    status TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE
  )
`);

// Create Risk Analysis History table
db.exec(`
  CREATE TABLE IF NOT EXISTS risk_analysis_history (
    id TEXT PRIMARY KEY,
    projectId TEXT NOT NULL,
    date TEXT NOT NULL,
    overallRiskScore REAL NOT NULL,
    riskLevel TEXT NOT NULL,
    summary TEXT,
    FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE
  )
`);

// Create Project Milestones table
db.exec(`
  CREATE TABLE IF NOT EXISTS project_milestones (
    id TEXT PRIMARY KEY,
    projectId TEXT NOT NULL,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    completed INTEGER DEFAULT 0,
    FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE
  )
`);

// Create Project Documents table
db.exec(`
  CREATE TABLE IF NOT EXISTS project_documents (
    id TEXT PRIMARY KEY,
    projectId TEXT NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    uploadDate TEXT NOT NULL,
    size TEXT,
    FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE
  )
`);

// Create indexes
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_projects_userId ON projects(userId);
  CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
  CREATE INDEX IF NOT EXISTS idx_risk_alerts_projectId ON risk_alerts(projectId);
  CREATE INDEX IF NOT EXISTS idx_risk_alerts_status ON risk_alerts(status);
  CREATE INDEX IF NOT EXISTS idx_risk_analysis_projectId ON risk_analysis_history(projectId);
`);

console.log('Database initialized successfully!');

db.close();

