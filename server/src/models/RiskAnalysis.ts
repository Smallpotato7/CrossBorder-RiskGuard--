import db from '../db/database.js';
import { randomUUID } from 'crypto';
import { RiskAnalysisHistoryItem, RiskAnalysisResult, RiskLevel } from '../types/index.js';
import { ProjectModel } from './Project.js';

export class RiskAnalysisModel {
  static addHistory(projectId: string, analysis: RiskAnalysisResult): RiskAnalysisHistoryItem {
    const id = randomUUID();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO risk_analysis_history (id, projectId, date, overallRiskScore, riskLevel, summary)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      id,
      projectId,
      now,
      analysis.overallRiskScore,
      analysis.riskLevel,
      analysis.summary
    );

    // Update project risk score and level
    ProjectModel.update(projectId, {
      riskScore: analysis.overallRiskScore,
      riskLevel: analysis.riskLevel
    });

    return {
      id,
      date: now,
      overallRiskScore: analysis.overallRiskScore,
      riskLevel: analysis.riskLevel,
      summary: analysis.summary
    };
  }

  static getHistory(projectId: string): RiskAnalysisHistoryItem[] {
    const rows = db.prepare('SELECT * FROM risk_analysis_history WHERE projectId = ? ORDER BY date DESC').all(projectId) as any[];
    return rows.map(row => ({
      id: row.id,
      date: row.date,
      overallRiskScore: row.overallRiskScore,
      riskLevel: row.riskLevel as RiskLevel,
      summary: row.summary || ''
    }));
  }
}

