import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, Sparkles, Calendar, Megaphone, Image,
  BarChart3, Building2, ChevronLeft, ChevronRight, Bell, User, Swords,
} from 'lucide-react';
import { useCompany } from '../hooks/useCompany';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { ToastContainer } from './Toast';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/generate', icon: Sparkles, label: 'Generate' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/campaigns', icon: Megaphone, label: 'Campaigns' },
  { to: '/assets', icon: Image, label: 'Assets' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/competitors', icon: Swords, label: 'Competitors' },
  { to: '/brand', icon: Building2, label: 'Brand Setup' },
];

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const { currentCompany, selectCompany } = useCompany();

  const { data: companies = [] } = useQuery({
    queryKey: ['companies'],
    queryFn: api.companies.list,
  });

  const handleCompanyChange = (e) => {
    const company = companies.find((c) => c.id === e.target.value);
    if (company) selectCompany(company);
  };

  if (companies.length > 0 && !currentCompany) {
    const savedId = localStorage.getItem('selectedCompanyId');
    const saved = companies.find((c) => c.id === savedId);
    selectCompany(saved || companies[0]);
  }

  return (
    <div className="flex h-screen bg-base">
      <aside
        className="flex flex-col border-r border-border bg-base transition-all duration-200 flex-shrink-0"
        style={{ width: collapsed ? 64 : 240 }}
      >
        <div className="flex items-center h-14 px-4 border-b border-border">
          {!collapsed && (
            <span className="font-display font-bold text-h4 text-accent truncate">
              MarketingAI
            </span>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto text-text-secondary hover:text-text-primary transition-colors p-1"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="flex-1 py-3 space-y-1 px-2">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-button text-body transition-all duration-150 ${
                  isActive
                    ? 'bg-accent-muted text-accent border-l-[3px] border-accent'
                    : 'text-text-secondary hover:text-text-primary hover:bg-hover'
                }`
              }
            >
              <Icon size={18} strokeWidth={1.5} />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center h-14 px-6 border-b border-border bg-base flex-shrink-0">
          <select
            value={currentCompany?.id || ''}
            onChange={handleCompanyChange}
            className="input text-meta min-w-[180px]"
          >
            {companies.length === 0 && <option value="">No companies</option>}
            {companies.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <div className="ml-auto flex items-center gap-4">
            <button className="text-text-secondary hover:text-text-primary transition-colors">
              <Bell size={18} strokeWidth={1.5} />
            </button>
            <div className="w-8 h-8 rounded-full bg-accent-muted flex items-center justify-center">
              <User size={16} strokeWidth={1.5} className="text-accent" />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
