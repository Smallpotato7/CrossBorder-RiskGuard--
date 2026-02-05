import db from '../db/database.js';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { User } from '../types/index.js';

export class UserModel {
  static create(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
    const id = randomUUID();
    const now = new Date().toISOString();
    const hashedPassword = bcrypt.hashSync(userData.password, 10);

    db.prepare(`
      INSERT INTO users (id, email, password, fullName, company, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, userData.email, hashedPassword, userData.fullName || null, userData.company || null, now, now);

    return this.findById(id)!;
  }

  static findByEmail(email: string): User | undefined {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    if (!row) return undefined;

    return {
      id: row.id,
      email: row.email,
      password: row.password,
      fullName: row.fullName,
      company: row.company,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };
  }

  static findById(id: string): User | undefined {
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as any;
    if (!row) return undefined;

    return {
      id: row.id,
      email: row.email,
      password: row.password,
      fullName: row.fullName,
      company: row.company,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };
  }

  static verifyPassword(password: string, hashedPassword: string): boolean {
    return bcrypt.compareSync(password, hashedPassword);
  }
}

