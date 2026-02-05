
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addProject } from '../services/mockData';
import { Project, ProjectStatus, RiskLevel, ProjectCategory } from '../types';
import { ArrowLeft, Save, FileText, Scale, Landmark } from 'lucide-react';

const ProjectForm: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    region: 'USA' as any,
    budget: '',
    category: 'Logistics' as ProjectCategory,
    manager: '',
    contractId: '',
    localLaws: '',
    settlementMethod: 'USD' as any,
    complianceCert: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProject: Project = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.name,
      description: formData.description,
      status: ProjectStatus.PLANNING,
      region: formData.region,
      budget: Number(formData.budget),
      spent: 0,
      riskScore: 0, // Default risk score
      riskLevel: RiskLevel.LOW,
      lastUpdated: new Date().toISOString().split('T')[0],
      category: formData.category,
      manager: formData.manager || 'Current User',
      startDate: new Date().toISOString().split('T')[0],
      riskHistory: [],
      americasDetails: {
        contractId: formData.contractId,
        localLaws: formData.localLaws,
        settlementMethod: formData.settlementMethod,
        complianceCert: formData.complianceCert
      },
      milestones: [],
      documents: []
    };
    
    addProject(newProject);
    navigate('/projects');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => navigate('/projects')} className="flex items-center text-slate-500 hover:text-slate-800 transition-colors mb-6">
        <ArrowLeft size={18} className="mr-1" />
        <span className="text-sm font-medium">取消并返回</span>
      </button>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 p-8 text-white">
          <h1 className="text-2xl font-bold">美洲市场跨境项目立项</h1>
          <p className="text-slate-400 text-sm mt-2 font-medium">请确保录入结构化合规信息以激活 AI 实时监测</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* Section: Basic Info */}
          <div>
            <h3 className="text-xs font-black uppercase text-blue-600 tracking-widest mb-4 flex items-center gap-2">
              <FileText size={16} /> 项目基础信息
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-1">项目名称</label>
                <input type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="例如：巴西智能设备分销第二阶段" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">目标市场</label>
                <select name="region" value={formData.region} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none">
                  <option value="USA">美国 (USA)</option>
                  <option value="Brazil">巴西 (Brazil)</option>
                  <option value="Mexico">墨西哥 (Mexico)</option>
                  <option value="Canada">加拿大 (Canada)</option>
                  <option value="Chile">智利 (Chile)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">预算额度 (USD)</label>
                <input type="number" name="budget" required value={formData.budget} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-1">项目详情描述</label>
                <textarea name="description" required rows={3} value={formData.description} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none resize-none" />
              </div>
            </div>
          </div>

          {/* Section: Americas Specifics */}
          <div className="bg-blue-50/30 p-6 rounded-2xl border border-blue-100">
            <h3 className="text-xs font-black uppercase text-blue-600 tracking-widest mb-4 flex items-center gap-2">
              <Scale size={16} /> 美洲市场准入与结构化数据
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">主合同编号</label>
                <input type="text" name="contractId" value={formData.contractId} onChange={handleChange} placeholder="CONTRACT-XXXX" className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">结算币种</label>
                <select name="settlementMethod" value={formData.settlementMethod} onChange={handleChange} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg outline-none">
                  <option value="USD">美元 (USD)</option>
                  <option value="BRL">巴西雷亚尔 (BRL)</option>
                  <option value="MXN">墨西哥比索 (MXN)</option>
                  <option value="CAD">加元 (CAD)</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-1">关联当地法律/条文</label>
                <input type="text" name="localLaws" value={formData.localLaws} onChange={handleChange} placeholder="如：USMCA Chapter 4, Brazil ICMS..." className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg outline-none" />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
             <button type="button" onClick={() => navigate('/projects')} className="px-6 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100 transition-all">取消</button>
            <button type="submit" className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-bold shadow-lg shadow-blue-200">
              <Save size={18} /> 立项并激活智控
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;
