
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getAlertById, updateAlertStatus, getProjectById } from '../services/mockData';
import { RiskAlert, AlertStatus, RiskLevel } from '../types';
import { ArrowLeft, Clock, CheckCircle2, AlertCircle, MoveRight, ShieldAlert, Activity, FileText, ChevronRight, Zap } from 'lucide-react';

const AlertDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [alert, setAlert] = useState<RiskAlert | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const foundAlert = getAlertById(id);
      setAlert(foundAlert);
    }
    setLoading(false);
  }, [id]);

  const handleStatusUpdate = (newStatus: AlertStatus) => {
    if (alert) {
      updateAlertStatus(alert.id, newStatus);
      setAlert({ ...alert, status: newStatus });
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">加载中...</div>;
  if (!alert) return <div className="p-8 text-center text-slate-500">预警记录不存在或已被归档。</div>;

  const getSeverityColor = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.CRITICAL: return 'bg-red-500 text-white shadow-red-200';
      case RiskLevel.HIGH: return 'bg-orange-500 text-white shadow-orange-200';
      case RiskLevel.MEDIUM: return 'bg-yellow-500 text-white shadow-yellow-200';
      default: return 'bg-blue-500 text-white shadow-blue-200';
    }
  };

  const getStatusStep = (current: AlertStatus) => {
    const steps = [AlertStatus.PENDING, AlertStatus.PROCESSING, AlertStatus.RESOLVED];
    const currentIndex = steps.indexOf(current);
    
    return (
      <div className="flex items-center w-full max-w-2xl mx-auto my-8">
        {steps.map((step, idx) => {
           const isActive = idx <= currentIndex;
           const isLast = idx === steps.length - 1;
           return (
             <React.Fragment key={step}>
                <div className="flex flex-col items-center relative">
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 z-10 ${
                     isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 scale-110' : 'bg-slate-200 text-slate-400'
                   }`}>
                     {idx + 1}
                   </div>
                   <span className={`absolute top-12 text-xs font-bold uppercase tracking-wider whitespace-nowrap ${
                     isActive ? 'text-blue-600' : 'text-slate-400'
                   }`}>
                     {step === AlertStatus.PENDING ? '待处置' : step === AlertStatus.PROCESSING ? '处理中' : '已闭环'}
                   </span>
                </div>
                {!isLast && (
                  <div className={`flex-1 h-1 mx-4 rounded-full transition-all duration-500 ${
                    idx < currentIndex ? 'bg-blue-600' : 'bg-slate-200'
                  }`} />
                )}
             </React.Fragment>
           );
        })}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <button onClick={() => navigate('/alerts')} className="flex items-center text-slate-500 hover:text-slate-800 transition-colors mb-6 group">
        <ArrowLeft size={18} className="mr-1 group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-medium">返回预警看板</span>
      </button>

      {/* Header Card */}
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden mb-8">
        <div className="p-8 border-b border-slate-100">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest shadow-lg ${getSeverityColor(alert.severity)}`}>
                  {alert.severity} Risk
                </span>
                <span className="text-slate-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                  <Clock size={12} /> {alert.createdAt}
                </span>
                <span className="text-slate-400 text-xs font-bold uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded">
                  {alert.type}
                </span>
              </div>
              <h1 className="text-3xl font-black text-slate-800 leading-tight mb-2">{alert.title}</h1>
              <div className="flex items-center gap-2 text-slate-500">
                 <span className="text-sm font-medium">关联项目:</span>
                 <Link to={`/projects/${alert.projectId}`} className="text-sm font-bold text-blue-600 hover:underline flex items-center gap-1">
                   {alert.projectName} <ChevronRight size={14} />
                 </Link>
              </div>
            </div>
            
            <div className="flex flex-col gap-2 shrink-0">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">处置状态流转</span>
               <div className="flex bg-slate-100 p-1 rounded-lg">
                 <button 
                   onClick={() => handleStatusUpdate(AlertStatus.PENDING)}
                   className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                     alert.status === AlertStatus.PENDING ? 'bg-white text-red-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                   }`}
                 >
                   待处置
                 </button>
                 <button 
                   onClick={() => handleStatusUpdate(AlertStatus.PROCESSING)}
                   className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                     alert.status === AlertStatus.PROCESSING ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                   }`}
                 >
                   处理中
                 </button>
                 <button 
                   onClick={() => handleStatusUpdate(AlertStatus.RESOLVED)}
                   className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                     alert.status === AlertStatus.RESOLVED ? 'bg-white text-green-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                   }`}
                 >
                   已闭环
                 </button>
               </div>
            </div>
          </div>
        </div>
        
        <div className="bg-slate-50/50 p-8 border-b border-slate-100">
           {getStatusStep(alert.status)}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Analysis */}
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
             <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
               <Zap className="text-purple-600" fill="currentColor" />
               AI 根因与影响分析
             </h3>
             <div className="space-y-6 text-sm leading-relaxed text-slate-600">
               <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                 <h4 className="font-bold text-blue-800 mb-2">核心风险归因</h4>
                 <p>
                   经系统监测，该风险主要源于<strong>{alert.type}</strong>维度的即时变动。
                   对于美洲市场，特别是涉及 {alert.projectName} 的业务链路，当前指标已突破预设的安全阈值。
                 </p>
               </div>
               
               <div>
                 <h4 className="font-bold text-slate-800 mb-2">潜在业务影响</h4>
                 <ul className="list-disc list-inside space-y-2 marker:text-slate-300">
                   <li>预计可能导致供应链交付延迟 3-5 天。</li>
                   <li>若未在 48 小时内响应，可能引发合规性罚款或关税成本上升。</li>
                   <li>可能影响项目的整体现金流周转效率。</li>
                 </ul>
               </div>

               <div>
                 <h4 className="font-bold text-slate-800 mb-2">建议处置方案</h4>
                 <p className="mb-2">建议立即启动 <span className="font-bold text-slate-800">Level 2 应急响应机制</span>：</p>
                 <div className="space-y-3">
                   <div className="flex items-start gap-3">
                     <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-500 shrink-0">1</div>
                     <p>核实具体变动数据源（如海关公告、汇率即时牌价）。</p>
                   </div>
                   <div className="flex items-start gap-3">
                     <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-500 shrink-0">2</div>
                     <p>通知项目负责人 {getProjectById(alert.projectId)?.manager || '项目经理'} 介入评估。</p>
                   </div>
                   <div className="flex items-start gap-3">
                     <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-500 shrink-0">3</div>
                     <p>调整后续物流或资金计划以对冲风险。</p>
                   </div>
                 </div>
               </div>
             </div>
           </div>
        </div>

        {/* Right Column: Meta & Actions */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white rounded-2xl p-6">
             <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-4">处置时效监控</h3>
             <div className="flex items-center gap-4 mb-6">
               <Activity className="text-green-400" size={24} />
               <div>
                 <p className="text-2xl font-bold">4h 12m</p>
                 <p className="text-[10px] text-slate-400 uppercase">距预警触发时长</p>
               </div>
             </div>
             <div className="w-full bg-slate-800 rounded-full h-1.5 mb-2 overflow-hidden">
               <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '35%' }}></div>
             </div>
             <p className="text-xs text-slate-400">剩余 SLA 响应时间: 19h 48m</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200">
             <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-4">相关附件</h3>
             <div className="space-y-3">
               <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100 transition-all">
                 <div className="bg-red-50 text-red-600 p-2 rounded-lg">
                   <FileText size={18} />
                 </div>
                 <div>
                   <p className="text-xs font-bold text-slate-700">风险原始报告.pdf</p>
                   <p className="text-[10px] text-slate-400">2.4 MB • Generated by AI</p>
                 </div>
               </div>
               <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100 transition-all">
                 <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                   <ShieldAlert size={18} />
                 </div>
                 <div>
                   <p className="text-xs font-bold text-slate-700">合规性审查快照</p>
                   <p className="text-[10px] text-slate-400">System Audit Log</p>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertDetails;
