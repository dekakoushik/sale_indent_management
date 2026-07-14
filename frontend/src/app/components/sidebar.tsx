'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../context/auth-context';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShoppingCart, Users, Layers, ShieldAlert, LogOut, Settings, BarChart2 } from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isAdmin = user?.role === 'ADMIN' || isSuperAdmin;

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, visible: true },
    { href: '/indents', label: 'Sales Indents', icon: ShoppingCart, visible: true },
    { href: '/masters/parties', label: 'Party Master', icon: Layers, visible: isAdmin },
    { href: '/masters/items', label: 'Item Master', icon: Layers, visible: isAdmin },
    { href: '/masters/groups', label: 'Group Master', icon: Layers, visible: isAdmin },
    { href: '/masters/units', label: 'Unit Master', icon: Layers, visible: isAdmin },
    { href: '/masters/agents', label: 'Sales Agents', icon: Users, visible: isAdmin },
    { href: '/audit-logs', label: 'Audit Logs', icon: ShieldAlert, visible: isSuperAdmin },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-gray-100 bg-white py-6 px-4 md:flex">
      <div className="flex items-center gap-3 px-2 mb-8">
        <img src="/logo.png" alt="PlyStory Logo" className="h-10 w-auto" />
        <div>
          <h1 className="font-bold text-gray-800 text-base leading-none">PSIMS</h1>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{user?.role?.replace('_', ' ')}</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {links.map((link) => {
          if (!link.visible) return null;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all duration-150 ${
                isActive
                  ? 'sidebar-link-active'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <link.icon className="h-5 w-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-100 pt-6 mt-4">
        <div className="flex items-center gap-3 px-2 mb-4">
          <div className="h-10 w-10 rounded-full bg-[#F15A2B]/20 flex items-center justify-center text-[#F15A2B] font-bold text-sm">
            {user?.name?.substring(0, 2).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-sm font-bold text-gray-800 truncate">{user?.name}</h4>
            <span className="text-xs text-gray-400 font-semibold truncate block">{user?.agentId}</span>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-red-650 transition hover:bg-red-50"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </aside>
  );
}
