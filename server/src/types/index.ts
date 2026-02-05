export enum RiskLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export enum ProjectStatus {
  PLANNING = 'Planning',
  ACTIVE = 'Active',
  ON_HOLD = 'On Hold',
  COMPLETED = 'Completed'
}

export enum AlertStatus {
  PENDING = 'Pending',
  PROCESSING = 'Processing',
  RESOLVED = 'Resolved'
}

export type ProjectCategory = 'Logistics' | 'Compliance' | 'Marketing' | 'Tech' | 'Other';

export interface RiskAnalysisHistoryItem {
  id: string;
  date: string;
  overallRiskScore: number;
  riskLevel: RiskLevel;
  summary: string;
}

export interface AmericasProjectDetails {
  contractId?: string;
  localLaws?: string;
  settlementMethod?: 'USD' | 'BRL' | 'MXN' | 'CAD' | 'Other';
  complianceCert?: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  date: string;
  completed: boolean;
}

export interface ProjectDocument {
  id: string;
  name: string;
  type: 'PDF' | 'DOC' | 'IMG' | 'XLS';
  uploadDate: string;
  size: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  region: 'USA' | 'Canada' | 'Mexico' | 'Brazil' | 'Chile' | 'Other-Americas';
  budget: number;
  spent: number;
  riskScore: number;
  riskLevel: RiskLevel;
  lastUpdated: string;
  category: ProjectCategory;
  manager: string;
  startDate: string;
  riskHistory: RiskAnalysisHistoryItem[];
  americasDetails: AmericasProjectDetails;
  milestones: ProjectMilestone[];
  documents: ProjectDocument[];
}

export interface RiskAnalysisResult {
  overallRiskScore: number;
  riskLevel: RiskLevel;
  summary: string;
  categories: {
    name: string;
    score: number;
    details: string;
    mitigation: string[];
  }[];
}

export interface RiskAlert {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  type: 'Policy' | 'Market' | 'Logistics' | 'Finance' | 'Compliance';
  severity: RiskLevel;
  status: AlertStatus;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  password: string;
  fullName?: string;
  company?: string;
  createdAt: string;
  updatedAt: string;
}

