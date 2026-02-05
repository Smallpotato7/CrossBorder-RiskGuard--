
import React, { useState, useEffect } from 'react';
import { Project, RiskLevel, ProjectCategory } from '../types';
import { getProjects, updateProject, deleteProject } from '../services/mockData';
import { Search, Filter, MoreVertical, Plus, Edit2, Trash2, ExternalLink } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const ProjectList: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory | 'All'>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [localProjects, setLocalProjects] = useState<Project[]>([]);
  
  useEffect(() => {
    setLocalProjects(getProjects());
  }, []);

  const getRiskBadge = (level: RiskLevel, score: number) => {
    const map = {
      [RiskLevel.CRITICAL]: { label: '极高', class: 'bg-red-100 text-red-700' },
      [RiskLevel.HIGH]: { label: '高', class: 'bg-orange-100 text-orange-700' },
      [RiskLevel.MEDIUM]: { label: '中', class: 'bg-yellow-100 text-yellow-700' },
      [RiskLevel.LOW]: { label: '低', class: 'bg-green-100 text-green-700' },
    };
    const config = map[level];
    return (
      <div className="flex items-center gap-2">
        <span className={`${config.class} px-2 py-1 rounded-full text-xs font-semibold`}>{config.label}</span>
        <span className="text-xs font-bold text-slate-400">({score})</span>
      </div>
    );
  };

  const getCategoryLabel = (cat: string) => {
    const map: Record<string, string> = {
      'Logistics': '物流',
      'Compliance': '合规',
      'Marketing': '市场',
      'Tech': '技术',
      'Other': '其他'
    };
    return map[cat] || cat;
  }

  const handleCategoryUpdate = (project: Project, newCategory: ProjectCategory) => {
    updateProject({ ...project, category: newCategory });
    setLocalProjects(getProjects());
    setEditingId(null);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('确定要删除这个项目吗？此操作无法撤销。')) {
      deleteProject(id);
      setLocalProjects(getProjects());
    }
    setActiveMenuId(null);
  };

  const filteredProjects = localProjects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.region.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Click outside to close menu
  useEffect(() => {
    const handleClickOutside = () => setActiveMenuId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">项目管理</h1>
          <p className="text-slate-500">管理跨境业务计划并监控实时风险。</p>
        </div>
        <Link to="/projects/new" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm">
          <Plus size={18} />
          <span>新建项目</span>
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/50">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="搜索项目或地区..." 
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">分类:</span>
            <select 
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as any)}
            >
              <option value="All">全部</option>
              <option value="Logistics">物流</option>
              <option value="Compliance">合规</option>
              <option value="Marketing">市场</option>
              <option value="Tech">技术</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                <th className="px-6 py-4">项目名称</th>
                <th className="px-6 py-4">分类</th>
                <th className="px-6 py-4">地区</th>
                <th className="px-6 py-4">预算</th>
                <th className="px-6 py-4">风险评分</th>
                <th className="px-6 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredProjects.map((project) => (
                <tr key={project.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => navigate(`/projects/${project.id}`)}>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">{project.name}</div>
                    <div className="text-xs text-slate-500 truncate max-w-xs">{project.description}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600" onClick={(e) => e.stopPropagation()}>
                    {editingId === project.id ? (
                      <select
                        autoFocus
                        className="block w-full px-2 py-1 text-xs border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md bg-white text-slate-700 shadow-sm"
                        value={project.category}
                        onChange={(e) => handleCategoryUpdate(project, e.target.value as ProjectCategory)}
                        onBlur={() => setEditingId(null)}
                      >
                        <option value="Logistics">物流</option>
                        <option value="Compliance">合规</option>
                        <option value="Marketing">市场</option>
                        <option value="Tech">技术</option>
                        <option value="Other">其他</option>
                      </select>
                    ) : (
                      <div className="flex items-center gap-2 group/cat">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800">
                          {getCategoryLabel(project.category)}
                        </span>
                        <button 
                          onClick={() => setEditingId(project.id)}
                          className="opacity-0 group-hover/cat:opacity-100 p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-all"
                          title="修改分类"
                        >
                          <Edit2 size={12} />
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{project.region}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">${project.budget.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    {getRiskBadge(project.riskLevel, project.riskScore)}
                  </td>
                  <td className="px-6 py-4 text-right relative" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-2">
                       <Link 
                        to={`/risk-analysis?projectId=${project.id}`}
                        className="text-xs font-medium text-blue-600 hover:text-blue-800 border border-blue-200 hover:bg-blue-50 px-3 py-1.5 rounded transition-colors"
                      >
                        分析
                      </Link>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuId(activeMenuId === project.id ? null : project.id);
                        }}
                        className={`p-1 rounded-full transition-colors ${activeMenuId === project.id ? 'bg-slate-100 text-slate-600' : 'text-slate-400 hover:text-slate-600'}`}
                      >
                        <MoreVertical size={16} />
                      </button>
                    </div>
                    {activeMenuId === project.id && (
                      <div className="absolute right-6 top-8 w-32 bg-white rounded-lg shadow-xl border border-slate-100 z-10 py-1 animate-in fade-in zoom-in duration-200 origin-top-right">
                        <button 
                          onClick={(e) => { e.stopPropagation(); navigate(`/projects/${project.id}`); }}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <ExternalLink size={14} /> 查看详情
                        </button>
                        <button 
                          onClick={(e) => handleDelete(e, project.id)}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <Trash2 size={14} /> 删除项目
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredProjects.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            未找到匹配的项目。
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectList;
