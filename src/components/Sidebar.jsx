import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ListChecks, Play, BarChart3, Scale, History, Settings, Cpu, Activity } from 'lucide-react';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/processes', label: 'Processes', icon: ListChecks },
  { to: '/simulator', label: 'Simulator', icon: Play },
  { to: '/live-scheduling', label: 'Live Scheduling', icon: Activity },
  { to: '/results', label: 'Results', icon: BarChart3 },
  { to: '/compare', label: 'Comparison', icon: Scale },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="sidebar no-print">
      <div className="brand">
        <div className="brand-logo"><Cpu size={22} /></div>
        <div className="brand-text">
          <strong>CPU Scheduler</strong>
          <span>Simulator</span>
        </div>
      </div>
      <nav>
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`} data-tip={label}>
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span>Operating Systems Lab</span>
        <span>UET Mardan</span>
      </div>
    </aside>
  );
}
