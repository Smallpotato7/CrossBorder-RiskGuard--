import express from 'express';
import { ProjectModel } from '../models/Project.js';
import { RiskAnalysisModel } from '../models/RiskAnalysis.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { ProjectStatus, RiskLevel } from '../types/index.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all projects
router.get('/', (req: AuthRequest, res) => {
  try {
    const projects = ProjectModel.findAll(req.userId);
    res.json(projects);
  } catch (error: any) {
    res.status(500).json({ error: error.message || '获取项目列表失败' });
  }
});

// Get project by ID
router.get('/:id', (req, res) => {
  try {
    const project = ProjectModel.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ error: '项目不存在' });
    }
    res.json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message || '获取项目详情失败' });
  }
});

// Create project
router.post('/', (req: AuthRequest, res) => {
  try {
    const {
      name,
      description,
      region,
      budget,
      category,
      manager,
      startDate,
      americasDetails
    } = req.body;

    if (!name || !region || !budget || !category) {
      return res.status(400).json({ error: '项目名称、地区、预算和分类是必填项' });
    }

    const project = ProjectModel.create({
      name,
      description: description || '',
      status: ProjectStatus.PLANNING,
      region,
      budget: Number(budget),
      spent: 0,
      riskScore: 0,
      riskLevel: RiskLevel.LOW,
      lastUpdated: new Date().toISOString().split('T')[0],
      category,
      manager: manager || 'Current User',
      startDate: startDate || new Date().toISOString().split('T')[0],
      americasDetails: americasDetails || {},
      userId: req.userId
    });

    res.status(201).json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message || '创建项目失败' });
  }
});

// Update project
router.put('/:id', (req, res) => {
  try {
    const project = ProjectModel.update(req.params.id, req.body);
    if (!project) {
      return res.status(404).json({ error: '项目不存在' });
    }
    res.json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message || '更新项目失败' });
  }
});

// Delete project
router.delete('/:id', (req, res) => {
  try {
    const success = ProjectModel.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ error: '项目不存在' });
    }
    res.json({ message: '项目已删除' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || '删除项目失败' });
  }
});

// Add risk analysis to project
router.post('/:id/risk-analysis', (req, res) => {
  try {
    const project = ProjectModel.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ error: '项目不存在' });
    }

    const analysis = req.body as any;
    const historyItem = RiskAnalysisModel.addHistory(req.params.id, analysis);

    // Get updated project
    const updatedProject = ProjectModel.findById(req.params.id);
    res.json(updatedProject);
  } catch (error: any) {
    res.status(500).json({ error: error.message || '添加风险分析失败' });
  }
});

export default router;

