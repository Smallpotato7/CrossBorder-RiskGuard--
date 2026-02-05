
import { Project, ProjectStatus, RiskLevel, RiskAnalysisResult, RiskAnalysisHistoryItem, RiskAlert, AlertStatus } from '../types';

let projects: Project[] = [
  {
    id: '1',
    name: '巴西消费电子分销链路建设',
    description: '在圣保罗建立分销中心，处理从深圳出口的智能家居设备。需应对巴西复杂的 ICMS 税制和 ANVISA 认证。',
    status: ProjectStatus.ACTIVE,
    region: 'Brazil',
    budget: 2000000,
    spent: 1450000,
    riskScore: 75,
    riskLevel: RiskLevel.HIGH,
    lastUpdated: '2024-03-25',
    category: 'Logistics',
    manager: '王大伟',
    startDate: '2024-01-15',
    riskHistory: [],
    americasDetails: {
      contractId: 'CONT-BR-2024-001',
      localLaws: 'Brazil Tax Law (ICMS), ANVISA Norms',
      settlementMethod: 'BRL',
      complianceCert: 'ANVISA'
    },
    milestones: [
      { id: 'm1', title: '完成选址考察', date: '2024-02-01', completed: true },
      { id: 'm2', title: '提交 ANVISA 认证', date: '2024-03-10', completed: true },
      { id: 'm3', title: '首批货物清关', date: '2024-04-15', completed: false },
      { id: 'm4', title: '正式运营', date: '2024-06-01', completed: false },
    ],
    documents: [
      { id: 'd1', name: 'Lease_Agreement_Sao_Paulo.pdf', type: 'PDF', uploadDate: '2024-02-05', size: '2.4 MB' },
      { id: 'd2', name: 'Logistics_Plan_V2.docx', type: 'DOC', uploadDate: '2024-01-20', size: '850 KB' },
    ]
  },
  {
    id: '2',
    name: '墨西哥美墨加协定(USMCA)合规升级',
    description: '针对汽车零配件出口，根据 USMCA 规则更新原产地标准和劳工合规审计。',
    status: ProjectStatus.ACTIVE,
    region: 'Mexico',
    budget: 500000,
    spent: 120000,
    riskScore: 45,
    riskLevel: RiskLevel.MEDIUM,
    lastUpdated: '2024-03-24',
    category: 'Compliance',
    manager: '李娜',
    startDate: '2024-02-01',
    riskHistory: [],
    americasDetails: {
      contractId: 'CONT-MX-USMCA',
      localLaws: 'USMCA Chapter 4, Mexico Labor Reform 2023',
      settlementMethod: 'USD',
      complianceCert: 'USMCA Certificate'
    },
    milestones: [
      { id: 'm1', title: '内部劳工审计启动', date: '2024-02-10', completed: true },
      { id: 'm2', title: '原产地规则培训', date: '2024-03-05', completed: false },
      { id: 'm3', title: '第三方合规认证', date: '2024-05-20', completed: false },
    ],
    documents: [
      { id: 'd1', name: 'USMCA_Chapter4_Analysis.pdf', type: 'PDF', uploadDate: '2024-02-12', size: '4.1 MB' },
    ]
  },
  {
    id: '3',
    name: '美国 301 调查应对与供应链关税优化',
    description: '针对美国对华 301 调查关税，通过转产东南亚或申请关税豁免来降低成本。',
    status: ProjectStatus.PLANNING,
    region: 'USA',
    budget: 1200000,
    spent: 50000,
    riskScore: 82,
    riskLevel: RiskLevel.CRITICAL,
    lastUpdated: '2024-03-26',
    category: 'Other',
    manager: '张建国',
    startDate: '2024-05-01',
    riskHistory: [],
    americasDetails: {
      contractId: 'US-SC-2024',
      localLaws: 'Section 301 of the Trade Act of 1974',
      settlementMethod: 'USD',
      complianceCert: 'Customs Ruling'
    },
    milestones: [
      { id: 'm1', title: '供应链成本分析', date: '2024-05-10', completed: false },
      { id: 'm2', title: '关税豁免申请提交', date: '2024-06-01', completed: false },
    ],
    documents: []
  }
];

let alerts: RiskAlert[] = [
  {
    id: 'a1',
    projectId: '3',
    projectName: '美国 301 调查应对',
    title: ' Section 301 关税豁免期限即将到期',
    type: 'Policy',
    severity: RiskLevel.CRITICAL,
    status: AlertStatus.PENDING,
    createdAt: '2024-03-27'
  },
  {
    id: 'a2',
    projectId: '1',
    projectName: '巴西消费电子分销',
    title: '巴西港口清关政策收紧',
    type: 'Logistics',
    severity: RiskLevel.HIGH,
    status: AlertStatus.PROCESSING,
    createdAt: '2024-03-26'
  },
  {
    id: 'a3',
    projectId: '2',
    projectName: '墨西哥 USMCA 合规升级',
    title: 'USMCA 劳工法合规审计报告延期',
    type: 'Compliance',
    severity: RiskLevel.MEDIUM,
    status: AlertStatus.RESOLVED,
    createdAt: '2024-03-20'
  }
];

export const getProjects = () => projects;
export const getProjectById = (id: string) => projects.find(p => p.id === id);
export const addProject = (project: Project) => { projects = [project, ...projects]; };
export const updateProject = (updatedProject: Project) => {
  projects = projects.map(p => p.id === updatedProject.id ? updatedProject : p);
};
export const deleteProject = (id: string) => {
  projects = projects.filter(p => p.id !== id);
};

export const getAlerts = () => alerts;
export const getAlertById = (id: string) => alerts.find(a => a.id === id);
export const updateAlertStatus = (alertId: string, status: AlertStatus) => {
  alerts = alerts.map(a => a.id === alertId ? { ...a, status } : a);
};

export const addRiskHistoryToProject = (projectId: string, analysis: RiskAnalysisResult) => {
  const projectIndex = projects.findIndex(p => p.id === projectId);
  if (projectIndex !== -1) {
    const newHistoryItem: RiskAnalysisHistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleString(),
      overallRiskScore: analysis.overallRiskScore,
      riskLevel: analysis.riskLevel,
      summary: analysis.summary
    };
    projects[projectIndex] = {
      ...projects[projectIndex],
      riskScore: analysis.overallRiskScore, // Sync the numeric score
      riskLevel: analysis.riskLevel,
      lastUpdated: new Date().toISOString().split('T')[0],
      riskHistory: [newHistoryItem, ...(projects[projectIndex].riskHistory || [])]
    };
  }
};
