import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { analyzeProjectRisk } from '../services/geminiService';
import { RiskAnalysisResult, RiskLevel } from '../types';
import { getProjectById, addRiskHistoryToProject } from '../services/mockData';
import { BrainCircuit, AlertOctagon, CheckSquare, ChevronRight, Loader2, ArrowRight } from 'lucide-react';

const RiskAnalysis: React.FC = () => {
  const location = useLocation();
  const [projectId, setProjectId] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [region, setRegion] = useState('Global');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RiskAnalysisResult | null>(null);
  const [error, setError] = useState('');

  // Auto-fill if redirected from Project List
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const pId = params.get('projectId');
    if (pId) {
      setProjectId(pId);
      const p = getProjectById(pId);
      if (p) {
        setDescription(p.description);
        setRegion(p.region);
      }
    }
  }, [location.search]);

  const handleAnalyze = async () => {
    if (!description) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const analysis = await analyzeProjectRisk(description, region);
      setResult(analysis);
      
      // If we are analyzing an existing project, save to history
      if (projectId) {
        addRiskHistoryToProject(projectId, analysis);
      }
    } catch (err) {
      setError('风险分析失败。请检查网络连接或稍后重试。');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score < 30) return 'bg-green-500';
    if (score < 70) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-8rem)]">
      {/* Input Section */}
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <BrainCircuit className="text-purple-600" />
            AI 智能风控评估
          </h1>
          <p className="text-slate-500 mt-2">
            利用 Gemini AI 扫描您的跨境项目，识别合规、物流、财务及市场风险。
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col">
          <label className="block text-sm font-medium text-slate-700 mb-2">目标地区</label>
          <select 
            value={region} 
            onChange={(e) => setRegion(e.target.value)}
            className="w-full mb-6 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
          >
            <option value="Global">全球</option>
            <option value="North America">北美</option>
            <option value="Europe">欧洲</option>
            <option value="Asia Pacific">亚太地区</option>
            <option value="LatAm">拉美</option>
            <option value="Middle East">中东</option>
          </select>

          <label className="block text-sm font-medium text-slate-700 mb-2">项目描述</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="请详细描述您的跨境业务计划（例如：'计划从德国进口医疗设备到巴西销售...'）"
            className="w-full flex-1 min-h-[200px] p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none text-slate-700 leading-relaxed"
          />

          <div className="mt-6 flex justify-end">
            <button
              onClick={handleAnalyze}
              disabled={loading || !description}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-white transition-all shadow-md
                ${loading || !description 
                  ? 'bg-slate-300 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'}`}
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  分析中...
                </>
              ) : (
                <>
                  开始评估
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </div>
          {error && <p className="mt-4 text-red-500 text-sm text-center">{error}</p>}
        </div>
      </div>

      {/* Results Section */}
      <div className="bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 p-6 overflow-y-auto">
        {!result && !loading && (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <AlertOctagon size={64} strokeWidth={1} className="mb-4" />
            <p className="text-lg">准备就绪</p>
            <p className="text-sm">输入项目详情以查看风险明细</p>
          </div>
        )}

        {loading && (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
             <div className="relative w-20 h-20">
              <div className="absolute top-0 left-0 w-full h-full border-4 border-slate-200 rounded-full"></div>
              <div className="absolute top-0 left-0 w-full h-full border-4 border-purple-500 rounded-full border-t-transparent animate-spin"></div>
             </div>
             <p className="animate-pulse font-medium">正在咨询全球风险知识库...</p>
          </div>
        )}

        {result && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">风险概况报告</h2>
                  <p className="text-slate-500 text-sm mt-1">AI 自动生成</p>
                </div>
                <div className={`px-4 py-2 rounded-full font-bold text-sm border ${
                  result.riskLevel === RiskLevel.CRITICAL ? 'bg-red-50 text-red-700 border-red-200' :
                  result.riskLevel === RiskLevel.HIGH ? 'bg-orange-50 text-orange-700 border-orange-200' :
                  'bg-green-50 text-green-700 border-green-200'
                }`}>
                  {result.riskLevel === 'Low' ? '低风险' : 
                   result.riskLevel === 'Medium' ? '中等风险' :
                   result.riskLevel === 'High' ? '高风险' : '极高风险'}
                </div>
              </div>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-1 h-4 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${getScoreColor(result.overallRiskScore)}`} 
                    style={{ width: `${result.overallRiskScore}%` }}
                  />
                </div>
                <span className="font-bold text-slate-700 w-12 text-right">{result.overallRiskScore}/100</span>
              </div>
              
              <p className="text-slate-600 text-sm leading-relaxed border-t border-slate-100 pt-4">
                {result.summary}
              </p>
            </div>

            {/* Categories */}
            <div className="space-y-4">
              {result.categories.map((cat, idx) => (
                <div key={idx} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800">{cat.name}</h3>
                    <div className="flex items-center gap-2">
                       <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                         cat.score > 70 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                       }`}>风险分: {cat.score}</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-sm text-slate-700 mb-4">{cat.details}</p>
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                        <CheckSquare size={14} />
                        缓解策略
                      </h4>
                      <ul className="space-y-2">
                        {cat.mitigation.map((m, mIdx) => (
                          <li key={mIdx} className="text-sm text-slate-600 flex items-start gap-2">
                            <ChevronRight size={16} className="text-purple-500 shrink-0 mt-0.5" />
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RiskAnalysis;