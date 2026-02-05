
import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProjectById, updateProject } from '../services/mockData';
import { Project, RiskLevel, ProjectStatus, ProjectMilestone, ProjectDocument } from '../types';
import { 
  ArrowLeft, Calendar, DollarSign, Landmark, User, ShieldAlert, 
  Edit2, Save, X, History, Coins, LayoutDashboard, Flag, 
  FileText, Paperclip, Download, CheckCircle2, Circle, TrendingUp, AlertTriangle, Plus
} from 'lucide-react';

type Tab = 'overview' | 'milestones' | 'financials' | 'documents';

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [project, setProject] = useState<Project | undefined>(undefined);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Project>>({});
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  
  // Milestone Adding State
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneDate, setNewMilestoneDate] = useState('');

  useEffect(() => {
    if (id) {
      const p = getProjectById(id);
      setProject(p);
      setEditForm(p || {});
    }
  }, [id]);

  if (!project) return <div className="p-8 text-center text-slate-500">项目未找到</div>;

  const handleEditToggle = () => {
    if (!isEditing) {
      setEditForm({ ...project });
    } else {
      setEditForm({ ...project });
    }
    setIsEditing(!isEditing);
  };

  const handleSave = () => {
    if (editForm && project) {
      const updatedProject = { ...project, ...editForm } as Project;
      updateProject(updatedProject);
      setProject(updatedProject);
      setIsEditing(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setEditForm(prev => ({
        ...prev,
        [name]: type === 'number' ? Number(value) : value
    }));
  };

  const handleAmericasChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setEditForm({
          ...editForm,
          americasDetails: {
              ...editForm.americasDetails!,
              [e.target.name]: e.target.value
          } as any
      });
  };

  const toggleMilestone = (milestoneId: string) => {
    if (!project) return;
    const updatedMilestones = project.milestones.map(m => 
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    const updatedProject = { ...project, milestones: updatedMilestones };
    updateProject(updatedProject);
    setProject(updatedProject);
  };

  const handleAddMilestone = () => {
    if (!newMilestoneTitle || !newMilestoneDate || !project) return;
    const newMilestone: ProjectMilestone = {
      id: Math.random().toString(36).substr(2, 9),
      title: newMilestoneTitle,
      date: newMilestoneDate,
      completed: false
    };
    const updatedProject = { ...project, milestones: [...project.milestones, newMilestone] };
    updateProject(updatedProject);
    setProject(updatedProject);
    setNewMilestoneTitle('');
    setNewMilestoneDate('');
    setShowAddMilestone(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0 && project) {
      const file = e.target.files[0];
      const newDoc: ProjectDocument = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: file.name.endsWith('.pdf') ? 'PDF' : file.name.endsWith('.doc') || file.name.endsWith('.docx') ? 'DOC' : 'IMG',
        uploadDate: new Date().toISOString().split('T')[0],
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`
      };
      const updatedProject = { ...project, documents: [...project.documents, newDoc] };
      updateProject(updatedProject);
      setProject(updatedProject);
    }
  };

  const updateStatus = (status: ProjectStatus) => {
      if(!project) return;
      const updatedProject = { ...project, status };
      updateProject(updatedProject);
      setProject(updatedProject);
  };

  const getRiskColor = (level: RiskLevel) => {
    switch(level) {
      case RiskLevel.CRITICAL: return 'text-red-600 bg-red-50 border-red-200';
      case RiskLevel.HIGH: return 'text-orange-600 bg-orange-50 border-orange-200';
      case RiskLevel.MEDIUM: return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  const statusSteps = [ProjectStatus.PLANNING, ProjectStatus.ACTIVE, ProjectStatus.COMPLETED];
  const currentStepIndex = statusSteps.indexOf(project.status === ProjectStatus.ON_HOLD ? ProjectStatus.ACTIVE : project.status);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex justify-between items-center">
        <button onClick={() => navigate('/projects')} className="flex items-center text-slate-500 hover:text-slate-800 transition-colors">
            <ArrowLeft size={18} className="mr-1" />
            <span className="text-sm font-medium">返回列表</span>
        </button>
        <div className="flex items-center gap-2">
            {project.status === ProjectStatus.ON_HOLD && (
                <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                    项目已挂起 (On Hold)
                </span>
            )}
             <Link to={`/risk-analysis?projectId=${project.id}`} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold transition-all shadow-md text-sm">
                <ShieldAlert size={16} /> AI 风险扫描
            </Link>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Header & Status Bar */}
        <div className="p-8 border-b border-slate-100">
            <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
                 <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="bg-slate-100 text-slate-800 text-[10px] font-black px-2 py-0.5 rounded-md uppercase border border-slate-200">
                            {project.category}
                        </span>
                        <span className="text-slate-400 text-[10px] font-bold">ID: {project.id}</span>
                    </div>
                    {isEditing ? (
                        <div className="space-y-3 max-w-2xl">
                            <input 
                                type="text" 
                                name="name" 
                                value={editForm.name} 
                                onChange={handleChange}
                                className="w-full text-3xl font-black text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none"
                            />
                            <textarea 
                                name="description" 
                                value={editForm.description} 
                                onChange={handleChange}
                                className="w-full text-base text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none resize-none"
                            />
                        </div>
                    ) : (
                        <>
                            <h1 className="text-3xl font-black text-slate-900 mb-2">{project.name}</h1>
                            <p className="text-slate-500 max-w-2xl text-base leading-relaxed">{project.description}</p>
                        </>
                    )}
                </div>
                <div>
                     {!isEditing ? (
                        <button onClick={handleEditToggle} className="text-slate-400 hover:text-blue-600 text-xs font-bold flex items-center gap-1 transition-colors border border-slate-200 rounded px-3 py-1.5 hover:bg-slate-50">
                            <Edit2 size={14} /> 编辑信息
                        </button>
                     ) : (
                         <div className="flex gap-2">
                            <button onClick={handleEditToggle} className="px-3 py-1.5 border border-slate-200 rounded text-xs font-bold text-slate-500 hover:bg-slate-50">取消</button>
                            <button onClick={handleSave} className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-bold hover:bg-blue-700">保存</button>
                        </div>
                     )}
                </div>
            </div>

            {/* Lifecycle Stepper */}
            <div className="relative flex items-center justify-between w-full max-w-3xl">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 -z-0"></div>
                {statusSteps.map((step, idx) => {
                    const isCompleted = idx <= currentStepIndex;
                    const isCurrent = idx === currentStepIndex;
                    return (
                        <button 
                            key={step} 
                            onClick={() => updateStatus(step)}
                            className="relative z-10 flex flex-col items-center group"
                            disabled={isEditing}
                        >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                                isCompleted ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-300 text-slate-300 group-hover:border-blue-400'
                            }`}>
                                {isCompleted ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                            </div>
                            <span className={`text-[10px] font-bold uppercase mt-2 ${isCurrent ? 'text-blue-600' : 'text-slate-400'}`}>
                                {step}
                            </span>
                        </button>
                    )
                })}
            </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50/50 px-8">
            {[
                { id: 'overview', label: '项目总览', icon: LayoutDashboard },
                { id: 'milestones', label: '里程碑与进度', icon: Flag },
                { id: 'financials', label: '财务与预算', icon: DollarSign },
                { id: 'documents', label: '文档与合约', icon: Paperclip },
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as Tab)}
                    className={`flex items-center gap-2 px-6 py-4 text-sm font-bold border-b-2 transition-colors ${
                        activeTab === tab.id 
                        ? 'border-blue-600 text-blue-600 bg-white' 
                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                    }`}
                >
                    <tab.icon size={16} />
                    {tab.label}
                </button>
            ))}
        </div>

        {/* Content Area */}
        <div className="p-8 min-h-[400px]">
            
            {/* TAB: OVERVIEW */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Basic Info Grid */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">目标市场</span>
                                {isEditing ? (
                                    <select name="region" value={editForm.region} onChange={handleChange} className="w-full p-1 bg-white border rounded">
                                        <option value="USA">USA</option><option value="Brazil">Brazil</option><option value="Mexico">Mexico</option>
                                    </select>
                                ) : (
                                    <div className="flex items-center gap-2 text-slate-800 font-bold"><Landmark size={18} className="text-blue-500"/> {project.region}</div>
                                )}
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">项目负责人</span>
                                {isEditing ? (
                                    <input type="text" name="manager" value={editForm.manager} onChange={handleChange} className="w-full p-1 bg-white border rounded"/>
                                ) : (
                                    <div className="flex items-center gap-2 text-slate-800 font-bold"><User size={18} className="text-blue-500"/> {project.manager}</div>
                                )}
                            </div>
                        </div>

                        {/* Americas Compliance Section */}
                        <div className="bg-white border border-slate-200 rounded-xl p-6">
                             <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <FileText size={16} className="text-blue-600"/> 美洲合规结构化档案
                             </h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-[10px] text-slate-400 font-bold uppercase">主合同编号</label>
                                    <p className="font-medium text-slate-700">{project.americasDetails.contractId || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-400 font-bold uppercase">适用法律</label>
                                    <p className="font-medium text-slate-700">{project.americasDetails.localLaws || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-400 font-bold uppercase">准入认证</label>
                                    <p className="font-medium text-slate-700">{project.americasDetails.complianceCert || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-400 font-bold uppercase">结算方式</label>
                                    <p className="font-medium text-slate-700">{project.americasDetails.settlementMethod || 'USD'}</p>
                                </div>
                             </div>
                        </div>

                        {/* Risk History */}
                        <div className="pt-6 border-t border-slate-100">
                            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <History size={16} /> 近期评估记录
                            </h3>
                            {project.riskHistory?.length > 0 ? (
                                <div className="space-y-3">
                                    {project.riskHistory.slice(0, 3).map(h => (
                                        <div key={h.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                            <span className="text-xs text-slate-500">{h.date}</span>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${getRiskColor(h.riskLevel)}`}>{h.riskLevel}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : <p className="text-slate-400 text-sm">暂无记录</p>}
                        </div>
                    </div>

                    {/* Sidebar Risk Card */}
                    <div className="lg:col-span-1">
                         <div className="bg-slate-900 rounded-2xl p-6 text-white h-full">
                            <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-6">当前风险等级</h3>
                            <div className={`p-8 rounded-xl border-2 border-dashed ${getRiskColor(project.riskLevel)} flex flex-col items-center justify-center text-center mb-6`}>
                                <span className="text-5xl font-black mb-2">{project.riskScore}</span>
                                <span className="text-sm font-medium opacity-80">{project.riskLevel.toUpperCase()}</span>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed text-center">
                                建议定期进行 AI 扫描以监控美洲市场政策波动对项目的影响。
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB: MILESTONES */}
            {activeTab === 'milestones' && (
                <div className="max-w-3xl mx-auto">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-slate-800">关键节点时间轴</h3>
                        {!showAddMilestone ? (
                            <button 
                                onClick={() => setShowAddMilestone(true)} 
                                className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded hover:bg-blue-100 flex items-center gap-1"
                            >
                                <Plus size={14}/> 添加节点
                            </button>
                        ) : (
                            <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4 duration-300">
                                <input 
                                    type="text" 
                                    placeholder="里程碑标题" 
                                    className="px-2 py-1 border border-slate-300 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                    value={newMilestoneTitle}
                                    onChange={(e) => setNewMilestoneTitle(e.target.value)}
                                />
                                <input 
                                    type="date" 
                                    className="px-2 py-1 border border-slate-300 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                    value={newMilestoneDate}
                                    onChange={(e) => setNewMilestoneDate(e.target.value)}
                                />
                                <button 
                                    onClick={handleAddMilestone}
                                    disabled={!newMilestoneTitle || !newMilestoneDate}
                                    className="bg-blue-600 text-white px-2 py-1 rounded text-sm hover:bg-blue-700 disabled:bg-slate-300"
                                >
                                    确定
                                </button>
                                <button onClick={() => setShowAddMilestone(false)} className="text-slate-400 hover:text-slate-600">
                                    <X size={18} />
                                </button>
                            </div>
                        )}
                    </div>
                    <div className="relative border-l-2 border-slate-100 ml-3 space-y-8 pl-8 py-2">
                        {project.milestones && project.milestones.length > 0 ? project.milestones.map((m) => (
                            <div key={m.id} className="relative group">
                                <div 
                                    onClick={() => toggleMilestone(m.id)}
                                    className={`absolute -left-[41px] top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-white cursor-pointer transition-colors ${
                                    m.completed ? 'border-green-500 text-green-500' : 'border-slate-300 text-transparent hover:border-blue-400'
                                }`}>
                                    <CheckCircle2 size={14} fill={m.completed ? "currentColor" : "none"} className={m.completed ? "text-white" : ""} />
                                </div>
                                <div className={`p-4 rounded-xl border transition-all ${
                                    m.completed ? 'bg-slate-50 border-slate-100 opacity-75' : 'bg-white border-slate-200 shadow-sm'
                                }`}>
                                    <div className="flex justify-between items-start">
                                        <h4 className={`font-bold ${m.completed ? 'text-slate-500 line-through' : 'text-slate-800'}`}>{m.title}</h4>
                                        <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                                            <Calendar size={12}/> {m.date}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="text-center text-slate-400 py-8">暂无里程碑计划</div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB: FINANCIALS */}
            {activeTab === 'financials' && (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="text-slate-500 font-medium mb-1 text-sm">总预算 (Total Budget)</h3>
                        <div className="text-3xl font-black text-slate-800 mb-6 flex items-center gap-2">
                            {isEditing ? (
                                <div className="flex items-center gap-2">
                                    <span className="text-lg text-slate-400">$</span>
                                    <input 
                                        type="number" 
                                        name="budget"
                                        value={editForm.budget} 
                                        onChange={handleChange} 
                                        className="bg-slate-50 border border-blue-300 rounded-lg px-2 py-1 text-2xl font-black w-48 focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                </div>
                            ) : (
                                <span>${project.budget.toLocaleString()}</span>
                            )}
                            <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded">{project.americasDetails.settlementMethod || 'USD'}</span>
                        </div>
                        
                        <div className="mb-2 flex justify-between text-xs font-bold text-slate-500">
                            <span>已支出: ${project.spent?.toLocaleString() || 0}</span>
                            <span>{Math.round(((project.spent || 0) / project.budget) * 100)}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                            <div 
                                className={`h-full rounded-full ${((project.spent || 0) / project.budget) > 0.9 ? 'bg-red-500' : 'bg-green-500'}`} 
                                style={{ width: `${Math.min(((project.spent || 0) / project.budget) * 100, 100)}%` }}
                            ></div>
                        </div>
                        {((project.spent || 0) / project.budget) > 0.9 && (
                            <div className="mt-4 flex items-center gap-2 text-xs font-bold text-red-600 bg-red-50 p-2 rounded">
                                <AlertTriangle size={14} /> 警告：预算即将耗尽
                            </div>
                        )}
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-bold text-slate-800 mb-2">支出明细概览</h3>
                        <div className="p-4 bg-slate-50 rounded-xl flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="bg-blue-100 text-blue-600 p-2 rounded-lg"><TrendingUp size={18}/></div>
                                <div>
                                    <p className="text-sm font-bold text-slate-700">物流与关税</p>
                                    <p className="text-xs text-slate-400">Section 301 Cost</p>
                                </div>
                            </div>
                            <span className="font-bold text-slate-800">$45,000</span>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-xl flex justify-between items-center">
                             <div className="flex items-center gap-3">
                                <div className="bg-purple-100 text-purple-600 p-2 rounded-lg"><User size={18}/></div>
                                <div>
                                    <p className="text-sm font-bold text-slate-700">人工与合规咨询</p>
                                    <p className="text-xs text-slate-400">Legal Counsel</p>
                                </div>
                            </div>
                            <span className="font-bold text-slate-800">$12,500</span>
                        </div>
                    </div>
                 </div>
            )}

            {/* TAB: DOCUMENTS */}
            {activeTab === 'documents' && (
                 <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-slate-800">项目文档库</h3>
                        <div>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                onChange={handleFileUpload}
                                accept=".pdf,.doc,.docx,.jpg,.png"
                            />
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="flex items-center gap-2 text-xs font-bold text-white bg-slate-900 px-4 py-2 rounded-lg hover:bg-slate-800"
                            >
                                <Paperclip size={14} /> 上传文件
                            </button>
                        </div>
                    </div>
                    
                    {project.documents && project.documents.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {project.documents.map(doc => (
                                <div key={doc.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all bg-white group">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-3 rounded-lg ${
                                            doc.type === 'PDF' ? 'bg-red-50 text-red-600' : 
                                            doc.type === 'DOC' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'
                                        }`}>
                                            <FileText size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{doc.name}</p>
                                            <p className="text-[10px] text-slate-400">{doc.uploadDate} • {doc.size}</p>
                                        </div>
                                    </div>
                                    <button className="text-slate-300 hover:text-blue-600 p-2">
                                        <Download size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
                            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                                <Paperclip size={32} />
                            </div>
                            <p className="text-slate-500 font-medium">暂无文件</p>
                            <p className="text-xs text-slate-400 mt-1">拖拽文件到此处或点击上传</p>
                        </div>
                    )}
                 </div>
            )}

        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;
