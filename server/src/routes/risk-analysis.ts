import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { analyzeProjectRisk } from '../services/geminiService.js';
import { RiskAnalysisModel } from '../models/RiskAnalysis.js';
import { ProjectModel } from '../models/Project.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Analyze project risk using Gemini AI
router.post('/analyze', async (req: AuthRequest, res) => {
  try {
    const { description, region, projectId } = req.body;

    if (!description) {
      return res.status(400).json({ error: '项目描述是必填项' });
    }

    // Call Gemini API for risk analysis
    const analysis = await analyzeProjectRisk(
      description,
      region || 'Global'
    );

    // If projectId is provided, save to history
    if (projectId) {
      const project = ProjectModel.findById(projectId);
      if (!project) {
        return res.status(404).json({ error: '项目不存在' });
      }

      RiskAnalysisModel.addHistory(projectId, analysis);
    }

    res.json(analysis);
  } catch (error: any) {
    console.error('Risk analysis error:', error);
    res.status(500).json({ 
      error: error.message || '风险分析失败，请稍后重试' 
    });
  }
});

export default router;

