
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { AlertTriangle, Activity, Briefcase, CheckCircle, ShieldCheck, TrendingUp } from 'lucide-react';
import StatsCard from '../components/StatsCard';
import { useNavigate } from 'react-router-dom';
import { getAlerts, getProjectById } from '../services/mockData';
import { RiskAlert, RiskLevel } from '../types';

const data = [
  { name: '美国', risk: 82, projects: 12 },
  { name: '巴西', risk: 75, projects: 8 },
  { name: '墨西哥', risk: 45, projects: 15 },
  { name: '加拿大', risk: 30, projects: 5 },
  { name: '智利', risk: 25, projects: 4 },
];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [recentAlerts, setRecentAlerts] = useState<RiskAlert[]>([]);

  useEffect(() => {
    setRecentAlerts(getAlerts().slice(0, 4));
  }, []);

  const getRegion = (projectId: string) => {
    const p = getProjectById(projectId);
    return p ? p.region : 'Unknown';
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="美洲活跃项目" 
          value="28" 
          icon={<Briefcase size={24} className="text-blue-600" />} 
          colorClass="bg-blue-500"
          trend="8%"
          trendUp={true}
        />
        <StatsCard 
          title="待处置预警" 
          value="12" 
          icon={<AlertTriangle size={24} className="text-red-600" />} 
          colorClass="bg-red-500"
          trend="3%"
          trendUp={false}
        />
        <StatsCard 
          title="美洲合规评分" 
          value="76/100" 
          icon={<ShieldCheck size={24} className="text-green-600" />} 
          colorClass="bg-green-500"
          trend="5%"
          trendUp={true}
        />
        <StatsCard 
          title="外汇波动敞口" 
          value="$1.2M" 
          icon={<TrendingUp size={24} className="text-orange-600" />} 
          colorClass="bg-orange-500"
          trend="2%"
          trendUp={true}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800">美洲各主要市场风险指数</h3>
            <span className="text-xs text-slate-400">实时数据基于 CBP & ANVISA</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="name" type="category" width={100} tick={{fill: '#64748b', fontSize: 12}} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="risk" radius={[0, 8, 8, 0]} barSize={28}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.risk > 70 ? '#ef4444' : entry.risk > 40 ? '#f97316' : '#22c55e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4">预警看板快讯</h3>
          <div className="space-y-4">
            {recentAlerts.length > 0 ? recentAlerts.map((alert) => (
              <div 
                key={alert.id} 
                onClick={() => navigate(`/alerts/${alert.id}`)}
                className="flex items-start space-x-3 p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className={`w-3 h-3 mt-1 rounded-full shrink-0 ${
                  alert.severity === RiskLevel.CRITICAL ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 
                  alert.severity === RiskLevel.HIGH ? 'bg-orange-400' : 
                  alert.severity === RiskLevel.MEDIUM ? 'bg-yellow-400' : 'bg-blue-400'
                }`} />
                <div className="flex-1">
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{alert.title}</h4>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-[10px] text-slate-400">{getRegion(alert.projectId)}</span>
                    <span className="text-[10px] px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-500 font-bold uppercase">{alert.type}</span>
                  </div>
                </div>
              </div>
            )) : (
              <p className="text-sm text-slate-400 text-center py-4">暂无活跃预警</p>
            )}
          </div>
          <button 
            onClick={() => navigate('/alerts')}
            className="w-full mt-6 py-3 text-xs text-blue-600 font-bold hover:bg-blue-50 rounded-xl border border-dashed border-blue-200 transition-colors"
          >
            进入全局预警看板
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
