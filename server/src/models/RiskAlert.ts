import db from '../db/database.js';
import { randomUUID } from 'crypto';
import { RiskAlert, AlertStatus, RiskLevel } from '../types/index.js';

export class RiskAlertModel {
  static findAll(projectId?: string): RiskAlert[] {
    let query = 'SELECT * FROM risk_alerts';
    const params: any[] = [];

    if (projectId) {
      query += ' WHERE projectId = ?';
      params.push(projectId);
    }

    query += ' ORDER BY createdAt DESC';

    const rows = db.prepare(query).all(...params) as any[];
    return rows.map(row => this.mapRowToAlert(row));
  }

  static findById(id: string): RiskAlert | undefined {
    const row = db.prepare('SELECT * FROM risk_alerts WHERE id = ?').get(id) as any;
    if (!row) return undefined;
    return this.mapRowToAlert(row);
  }

  static create(alertData: Omit<RiskAlert, 'id' | 'createdAt'>): RiskAlert {
    const id = randomUUID();
    const now = new Date().toISOString().split('T')[0];

    db.prepare(`
      INSERT INTO risk_alerts (id, projectId, projectName, title, type, severity, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      alertData.projectId,
      alertData.projectName,
      alertData.title,
      alertData.type,
      alertData.severity,
      alertData.status,
      now
    );

    return this.findById(id)!;
  }

  static updateStatus(id: string, status: AlertStatus): RiskAlert | undefined {
    db.prepare('UPDATE risk_alerts SET status = ? WHERE id = ?').run(status, id);
    return this.findById(id);
  }

  static delete(id: string): boolean {
    const result = db.prepare('DELETE FROM risk_alerts WHERE id = ?').run(id);
    return result.changes > 0;
  }

  private static mapRowToAlert(row: any): RiskAlert {
    return {
      id: row.id,
      projectId: row.projectId,
      projectName: row.projectName,
      title: row.title,
      type: row.type as any,
      severity: row.severity as RiskLevel,
      status: row.status as AlertStatus,
      createdAt: row.createdAt
    };
  }
}

