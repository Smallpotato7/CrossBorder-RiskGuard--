
import React, { useState } from 'react';
import { Newspaper, ExternalLink, Globe, AlertTriangle, X, BrainCircuit } from 'lucide-react';

const Monitoring: React.FC = () => {
  const [selectedPolicy, setSelectedPolicy] = useState<any | null>(null);

  const policies = [
    {
      id: 1,
      source: 'USTR',
      region: '美国',
      title: '关于《1974年贸易法》第301条对华关税四年期复审结果公告',
      summary: '涉及维持现有加征关税，并对电动汽车、锂电池、关键矿物等战略部门进一步提高关税率。',
      date: '2024-03-25',
      impact: 'High',
      aiAnalysis: '本公告确认了对华 301 关税的延续性，并针对新能源产业链（EV、电池、矿产）显著提升了关税壁垒。这直接增加了从中国出口相关产品到美国的落地成本。建议重新评估供应链路线，考虑通过墨西哥或东南亚进行合规的供应链转移，或申请特定的产品排除。'
    },
    {
      id: 2,
      source: 'Secretariat',
      region: '墨西哥',
      title: 'USMCA 劳工执法机制对汽车制造业发起最新审计',
      summary: '针对蒙特雷工业区的劳工结社自由及集体谈判权合规性进行突击现场审查。',
      date: '2024-03-24',
      impact: 'Medium',
      aiAnalysis: 'USMCA 快速响应劳工机制 (RRM) 的激活频率正在上升。此次审计聚焦蒙特雷汽车产业带，可能导致涉事工厂出口货物在边境被扣留。建议立即自查工厂的工会选举流程及集体谈判协议 (CBA) 的合规性，确保符合墨西哥 2019 劳工改革法案。'
    },
    {
      id: 3,
      source: 'ANVISA',
      region: '巴西',
      title: '第 843/2024 号决议：调整医疗设备进口注册流程',
      summary: '简化部分低风险医疗器械的入关申请，但对体外诊断试剂增加生产质量体系远程核查。',
      date: '2024-03-22',
      impact: 'Medium',
      aiAnalysis: '巴西 ANVISA 的新决议呈现“抓大放小”的趋势。虽然低风险设备准入加快，但对 IVD 试剂的 GMP 核查要求收紧。这可能延长体外诊断类产品的上市周期 3-6 个月。建议提前准备远程审计所需的数字化质量体系文档。'
    }
  ];

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Globe className="text-blue-600" size={24} />
            美洲政策实时监控
          </h1>
          <p className="text-slate-500 mt-1">智控引擎正在全天候监测美洲官方机构 (USTR, ANVISA, CBSA) 的最新通告</p>
        </div>
        <div className="bg-blue-600 text-white text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest flex items-center gap-2 animate-pulse">
          <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
          Live Data Stream
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {policies.map(policy => (
          <div key={policy.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="flex">
              <div className="w-1.5 bg-blue-600"></div>
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <span className="bg-slate-100 text-slate-600 text-[10px] font-black px-2 py-1 rounded-md border border-slate-200 uppercase">{policy.source}</span>
                    <span className="text-xs font-bold text-blue-600">{policy.region}</span>
                    <span className="text-xs text-slate-400 font-medium">{policy.date}</span>
                  </div>
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold ${
                    policy.impact === 'High' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-orange-50 text-orange-600 border border-orange-100'
                  }`}>
                    <AlertTriangle size={12} />
                    {policy.impact === 'High' ? '重大业务影响' : '中等影响'}
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-3">{policy.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-6">{policy.summary}</p>
                <div className="flex justify-end gap-3">
                   <button 
                     onClick={() => setSelectedPolicy(policy)}
                     className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                   >
                     <BrainCircuit size={14} /> AI 核心解读
                   </button>
                   <a 
                     href="#" 
                     onClick={(e) => { e.preventDefault(); alert('模拟跳转到官方源网站...'); }}
                     className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                   >
                     <ExternalLink size={14} /> 查看原文
                   </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* AI Analysis Modal */}
      {selectedPolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 flex justify-between items-start">
              <div>
                <h3 className="text-white font-bold flex items-center gap-2 mb-1">
                  <BrainCircuit className="text-purple-400" /> AI 智库深度解读
                </h3>
                <p className="text-slate-400 text-xs">Based on Gemini Pro Analysis</p>
              </div>
              <button onClick={() => setSelectedPolicy(null)} className="text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-8">
              <h4 className="font-bold text-slate-800 mb-4 text-lg leading-tight">{selectedPolicy.title}</h4>
              <div className="bg-purple-50 p-6 rounded-xl border border-purple-100 text-slate-700 text-sm leading-relaxed shadow-inner">
                {selectedPolicy.aiAnalysis}
              </div>
              <div className="mt-6 flex justify-end">
                <button 
                  onClick={() => setSelectedPolicy(null)}
                  className="px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Monitoring;
