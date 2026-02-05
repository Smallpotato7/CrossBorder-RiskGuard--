
import React, { useState, useEffect } from 'react';
import { getAlerts, updateAlertStatus } from '../services/mockData';
import { RiskAlert, AlertStatus, RiskLevel } from '../types';
import { Clock, CheckCircle2, AlertCircle, MoveRight, Settings, X, Save, TrendingUp, Truck, Scale } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AlertKanban: React.FC = () => {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState<RiskAlert[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({
    exchangeRate: 5, // %
    logisticsDelay: 3, // Days
    tariffChange: 0.5 // %
  });

  useEffect(() => {
    setAlerts(getAlerts());
  }, []);

  const handleStatusChange = (id: string, newStatus: AlertStatus) => {
    updateAlertStatus(id, newStatus);
    setAlerts(getAlerts());
  };

  const Column = ({ title, status, icon, color }: { title: string, status: AlertStatus, icon: React.ReactNode, color: string }) => {
    const columnAlerts = alerts.filter(a => a.status === status);
    return (
      <div className="flex flex-col w-full min-w-[300px] bg-slate-100/50 rounded-2xl p-4 kanban-column border border-slate-200">
        <div className="flex items-center justify-between mb-4 px-2">
          <div className="flex items-center gap-2">
            <div className={`${color} text-white p-1 rounded-md`}>{icon}</div>
            <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">{title}</h3>
          </div>
          <span className="bg-white border border-slate-200 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded-full">{columnAlerts.length}</span>
        </div>
        
        <div className="space-y-4">
          {columnAlerts.map(alert => (
            <div key={alert.id} className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-l-blue-500 group hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-2">
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                  alert.severity === RiskLevel.CRITICAL ? 'bg-red-50 text-red-600' : 
                  alert.severity === RiskLevel.HIGH ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
                }`}>{alert.severity}</span>
                <span className="text-[10px] font-bold text-slate-400">{alert.createdAt}</span>
              </div>
              <h4 className="text-sm font-bold text-slate-800 leading-tight mb-1">{alert.title}</h4>
              <p className="text-[11px] text-slate-400 font-medium mb-4">{alert.projectName}</p>
              
              <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                <div className="flex gap-1">
                   {status !== AlertStatus.PENDING && (
                     <button onClick={() => handleStatusChange(alert.id, AlertStatus.PENDING)} className="p-1.5 hover:bg-slate-50 rounded-md transition-colors text-slate-300 hover:text-slate-600">
                       <Clock size={14} />
                     </button>
                   )}
                   {status !== AlertStatus.PROCESSING && (
                     <button onClick={() => handleStatusChange(alert.id, AlertStatus.PROCESSING)} className="p-1.5 hover:bg-slate-50 rounded-md transition-colors text-slate-300 hover:text-blue-600">
                       <MoveRight size={14} />
                     </button>
                   )}
                   {status !== AlertStatus.RESOLVED && (
                     <button onClick={() => handleStatusChange(alert.id, AlertStatus.RESOLVED)} className="p-1.5 hover:bg-slate-50 rounded-md transition-colors text-slate-300 hover:text-green-600">
                       <CheckCircle2 size={14} />
                     </button>
                   )}
                </div>
                <button 
                  onClick={() => navigate(`/alerts/${alert.id}`)}
                  className="text-[10px] font-bold text-blue-600 uppercase hover:underline"
                >
                  查看详情
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 relative">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">风险预警智控看板</h1>
          <p className="text-slate-500 mt-1">闭环管理：预警捕获 -> 处置响应 -> 闭环归档</p>
        </div>
        <button 
          onClick={() => setShowSettings(true)}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm text-sm font-medium"
        >
          <Settings size={16} />
          阈值配置
        </button>
      </div>

      {showSettings && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
               <h3 className="font-bold text-slate-800 flex items-center gap-2">
                 <Settings size={18} className="text-blue-600"/>
                 自定义预警阈值
               </h3>
               <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600">
                 <X size={20} />
               </button>
             </div>
             <div className="p-6 space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase flex items-center gap-2">
                       <TrendingUp size={14} /> 汇率波动预警阈值
                    </label>
                    <div className="flex items-center gap-3">
                      <input 
                        type="number" 
                        value={settings.exchangeRate}
                        onChange={(e) => setSettings({...settings, exchangeRate: Number(e.target.value)})}
                        className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-800"
                      />
                      <span className="text-sm font-bold text-slate-400">%</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1.5">当监测货币（BRL/MXN）单日波动超过此值时触发 High 级别预警。</p>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase flex items-center gap-2">
                       <Truck size={14} /> 物流延误容忍度
                    </label>
                    <div className="flex items-center gap-3">
                      <input 
                        type="number" 
                        value={settings.logisticsDelay}
                        onChange={(e) => setSettings({...settings, logisticsDelay: Number(e.target.value)})}
                        className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-800"
                      />
                      <span className="text-sm font-bold text-slate-400">天</span>
                    </div>
                     <p className="text-[10px] text-slate-400 mt-1.5">关键节点（清关/干线运输）延误超过此天数触发预警。</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase flex items-center gap-2">
                       <Scale size={14} /> 关税变动敏感度
                    </label>
                    <div className="flex items-center gap-3">
                      <input 
                        type="number" 
                        value={settings.tariffChange}
                        onChange={(e) => setSettings({...settings, tariffChange: Number(e.target.value)})}
                        className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-800"
                      />
                      <span className="text-sm font-bold text-slate-400">%</span>
                    </div>
                     <p className="text-[10px] text-slate-400 mt-1.5">HS编码对应的税率变动幅度超过此值时立即推送。</p>
                  </div>
                </div>
             </div>
             <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
               <button onClick={() => setShowSettings(false)} className="px-4 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">取消</button>
               <button onClick={() => setShowSettings(false)} className="px-6 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-lg shadow-blue-200 transition-all flex items-center gap-2">
                 <Save size={16} /> 保存配置
               </button>
             </div>
           </div>
         </div>
       )}

      <div className="flex flex-col lg:flex-row gap-6 overflow-x-auto pb-8">
        <Column title="待处置预警 (PENDING)" status={AlertStatus.PENDING} icon={<AlertCircle size={16}/>} color="bg-red-500" />
        <Column title="响应处置中 (PROCESSING)" status={AlertStatus.PROCESSING} icon={<Clock size={16}/>} color="bg-orange-500" />
        <Column title="已评估闭备 (RESOLVED)" status={AlertStatus.RESOLVED} icon={<CheckCircle2 size={16}/>} color="bg-green-500" />
      </div>
    </div>
  );
};

export default AlertKanban;
