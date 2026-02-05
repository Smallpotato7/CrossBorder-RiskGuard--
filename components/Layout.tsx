
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ListTodo, ShieldAlert, LogOut, Globe2, PlusSquare, BellRing, Newspaper } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthPage = ['/login', '/register'].includes(location.pathname);
  if (isAuthPage) return <>{children}</>;

  const navItems = [
    { label: '仪表盘', path: '/', icon: <LayoutDashboard size={20} /> },
    { label: '项目档案', path: '/projects', icon: <ListTodo size={20} /> },
    { label: '预警看板', path: '/alerts', icon: <BellRing size={20} /> },
    { label: 'AI 风险扫描', path: '/risk-analysis', icon: <ShieldAlert size={20} /> },
    { label: '政策动态', path: '/monitoring', icon: <Newspaper size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full z-10 shadow-2xl">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Globe2 className="text-blue-400" size={20} />
            <span className="text-lg font-bold tracking-tight">跨境项目风险智控管理系统</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest font-bold">Intelligent Control System</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40 translate-x-1' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.icon}
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link to="/projects/new" className="flex items-center space-x-3 text-slate-400 hover:text-white w-full px-4 py-3 mb-2 transition-colors hover:bg-slate-800 rounded-lg">
             <PlusSquare size={20} />
             <span className="text-sm">美洲项目立项</span>
           </Link>
          <button onClick={() => navigate('/login')} className="flex items-center space-x-3 text-slate-400 hover:text-red-400 w-full px-4 py-2 transition-colors text-sm">
            <LogOut size={20} />
            <span>注销登录</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-64 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20 px-8 py-4 flex justify-between items-center shadow-sm">
          <h2 className="text-xl font-bold text-slate-800">
            {navItems.find(i => i.path === location.pathname)?.label || '智控管理'}
          </h2>
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 px-3 py-1 bg-green-50 rounded-full">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-bold text-green-700">美洲数据链路已对接</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">AM</div>
              <span className="text-xs font-medium text-slate-600">美洲区合规总监</span>
            </div>
          </div>
        </header>
        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
