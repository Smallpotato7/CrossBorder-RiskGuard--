import db from '../db/database.js';
import { randomUUID } from 'crypto';
import { Project, ProjectStatus, RiskLevel, ProjectCategory, RiskAnalysisHistoryItem, ProjectMilestone, ProjectDocument } from '../types/index.js';

export class ProjectModel {
  static findAll(userId?: string): Project[] {
    let query = `
      SELECT * FROM projects
    `;
    const params: any[] = [];

    if (userId) {
      query += ' WHERE userId = ?';
      params.push(userId);
    }

    const rows = db.prepare(query).all(...params) as any[];

    return rows.map(row => this.mapRowToProject(row));
  }

  static findById(id: string): Project | undefined {
    const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as any;
    if (!row) return undefined;

    return this.mapRowToProject(row);
  }

  static create(projectData: Omit<Project, 'id' | 'riskHistory' | 'milestones' | 'documents'> & { userId?: string }): Project {
    const id = randomUUID();
    const now = new Date().toISOString().split('T')[0];

    db.prepare(`
      INSERT INTO projects (
        id, name, description, status, region, budget, spent, riskScore, riskLevel,
        lastUpdated, category, manager, startDate, contractId, localLaws,
        settlementMethod, complianceCert, userId, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      projectData.name,
      projectData.description,
      projectData.status,
      projectData.region,
      projectData.budget,
      projectData.spent || 0,
      projectData.riskScore || 0,
      projectData.riskLevel || RiskLevel.LOW,
      now,
      projectData.category,
      projectData.manager,
      projectData.startDate,
      projectData.americasDetails?.contractId || null,
      projectData.americasDetails?.localLaws || null,
      projectData.americasDetails?.settlementMethod || null,
      projectData.americasDetails?.complianceCert || null,
      projectData.userId || null,
      now
    );

    return this.findById(id)!;
  }

  static update(id: string, projectData: Partial<Project>): Project | undefined {
    const existing = this.findById(id);
    if (!existing) return undefined;

    const updates: string[] = [];
    const values: any[] = [];

    if (projectData.name !== undefined) {
      updates.push('name = ?');
      values.push(projectData.name);
    }
    if (projectData.description !== undefined) {
      updates.push('description = ?');
      values.push(projectData.description);
    }
    if (projectData.status !== undefined) {
      updates.push('status = ?');
      values.push(projectData.status);
    }
    if (projectData.region !== undefined) {
      updates.push('region = ?');
      values.push(projectData.region);
    }
    if (projectData.budget !== undefined) {
      updates.push('budget = ?');
      values.push(projectData.budget);
    }
    if (projectData.spent !== undefined) {
      updates.push('spent = ?');
      values.push(projectData.spent);
    }
    if (projectData.riskScore !== undefined) {
      updates.push('riskScore = ?');
      values.push(projectData.riskScore);
    }
    if (projectData.riskLevel !== undefined) {
      updates.push('riskLevel = ?');
      values.push(projectData.riskLevel);
    }
    if (projectData.category !== undefined) {
      updates.push('category = ?');
      values.push(projectData.category);
    }
    if (projectData.manager !== undefined) {
      updates.push('manager = ?');
      values.push(projectData.manager);
    }
    if (projectData.americasDetails) {
      if (projectData.americasDetails.contractId !== undefined) {
        updates.push('contractId = ?');
        values.push(projectData.americasDetails.contractId);
      }
      if (projectData.americasDetails.localLaws !== undefined) {
        updates.push('localLaws = ?');
        values.push(projectData.americasDetails.localLaws);
      }
      if (projectData.americasDetails.settlementMethod !== undefined) {
        updates.push('settlementMethod = ?');
        values.push(projectData.americasDetails.settlementMethod);
      }
      if (projectData.americasDetails.complianceCert !== undefined) {
        updates.push('complianceCert = ?');
        values.push(projectData.americasDetails.complianceCert);
      }
    }

    updates.push('lastUpdated = ?');
    values.push(new Date().toISOString().split('T')[0]);
    values.push(id);

    if (updates.length > 1) {
      db.prepare(`UPDATE projects SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }

    return this.findById(id);
  }

  static delete(id: string): boolean {
    const result = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    return result.changes > 0;
  }

  static getMilestones(projectId: string): ProjectMilestone[] {
    const rows = db.prepare('SELECT * FROM project_milestones WHERE projectId = ? ORDER BY date').all(projectId) as any[];
    return rows.map(row => ({
      id: row.id,
      title: row.title,
      date: row.date,
      completed: Boolean(row.completed)
    }));
  }

  static getDocuments(projectId: string): ProjectDocument[] {
    const rows = db.prepare('SELECT * FROM project_documents WHERE projectId = ? ORDER BY uploadDate DESC').all(projectId) as any[];
    return rows.map(row => ({
      id: row.id,
      name: row.name,
      type: row.type,
      uploadDate: row.uploadDate,
      size: row.size
    }));
  }

  static getRiskHistory(projectId: string): RiskAnalysisHistoryItem[] {
    const rows = db.prepare('SELECT * FROM risk_analysis_history WHERE projectId = ? ORDER BY date DESC').all(projectId) as any[];
    return rows.map(row => ({
      id: row.id,
      date: row.date,
      overallRiskScore: row.overallRiskScore,
      riskLevel: row.riskLevel as RiskLevel,
      summary: row.summary || ''
    }));
  }

  private static mapRowToProject(row: any): Project {
    const projectId = row.id;
    return {
      id: projectId,
      name: row.name,
      description: row.description || '',
      status: row.status as ProjectStatus,
      region: row.region as any,
      budget: row.budget,
      spent: row.spent || 0,
      riskScore: row.riskScore || 0,
      riskLevel: row.riskLevel as RiskLevel,
      lastUpdated: row.lastUpdated,
      category: row.category as ProjectCategory,
      manager: row.manager || '',
      startDate: row.startDate,
      riskHistory: this.getRiskHistory(projectId),
      americasDetails: {
        contractId: row.contractId || undefined,
        localLaws: row.localLaws || undefined,
        settlementMethod: (row.settlementMethod as any) || undefined,
        complianceCert: row.complianceCert || undefined
      },
      milestones: this.getMilestones(projectId),
      documents: this.getDocuments(projectId)
    };
  }
}

