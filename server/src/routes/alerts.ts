import express from 'express';
import { RiskAlertModel } from '../models/RiskAlert.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { AlertStatus } from '../types/index.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all alerts
router.get('/', (req, res) => {
  try {
    const { projectId } = req.query;
    const alerts = RiskAlertModel.findAll(projectId as string | undefined);
    res.json(alerts);
  } catch (error: any) {
    res.status(500).json({ error: error.message || '获取预警列表失败' });
  }
});

// Get alert by ID
router.get('/:id', (req, res) => {
  try {
    const alert = RiskAlertModel.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ error: '预警不存在' });
    }
    res.json(alert);
  } catch (error: any) {
    res.status(500).json({ error: error.message || '获取预警详情失败' });
  }
});

// Create alert
router.post('/', (req, res) => {
  try {
    const {
      projectId,
      projectName,
      title,
      type,
      severity,
      status
    } = req.body;

    if (!projectId || !projectName || !title || !type || !severity) {
      return res.status(400).json({ error: '项目ID、项目名称、标题、类型和严重程度是必填项' });
    }

    const alert = RiskAlertModel.create({
      projectId,
      projectName,
      title,
      type,
      severity,
      status: status || AlertStatus.PENDING
    });

    res.status(201).json(alert);
  } catch (error: any) {
    res.status(500).json({ error: error.message || '创建预警失败' });
  }
});

// Update alert status
router.put('/:id/status', (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !Object.values(AlertStatus).includes(status)) {
      return res.status(400).json({ error: '无效的状态值' });
    }

    const alert = RiskAlertModel.updateStatus(req.params.id, status);
    if (!alert) {
      return res.status(404).json({ error: '预警不存在' });
    }
    res.json(alert);
  } catch (error: any) {
    res.status(500).json({ error: error.message || '更新预警状态失败' });
  }
});

// Delete alert
router.delete('/:id', (req, res) => {
  try {
    const success = RiskAlertModel.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ error: '预警不存在' });
    }
    res.json({ message: '预警已删除' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || '删除预警失败' });
  }
});

export default router;

