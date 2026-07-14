'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../context/auth-context';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShoppingCart, Users, Layers, ShieldAlert, LogOut, Menu } from 'lucide-react';

export default function BottomNav() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isAdmin = user?.role === 'ADMIN' || isSuperAdmin;

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, visible: true },
    { href: '/indents', label: 'Indents', icon: ShoppingCart, visible: true },
    { href: '/masters/parties', label: 'Parties', icon: Layers, visible: isAdmin },
    { href: '/masters/agents', label: 'Agents', icon: Users, visible: isAdmin },
    { href: '/masters/items', label: 'Items', icon: Layers, visible: isAdmin },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 flex border-t border-gray-100 bg-white py-2 justify-around md:hidden shadow-lg px-2">
      {links.map((link) => {
        if (!link.visible) return null;
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${
              isActive ? 'text-[#F15A2B]' : 'text-gray-500'
            }`}
          >
            <link.icon className="h-5 w-5" />
            <span className="text-[10px] font-bold mt-1">{link.label}</span>
          </Link>
        );
      })}
      <button
        onClick={logout}
        className="flex flex-col items-center justify-center py-1 px-3 text-red-500"
      >
        <LogOut className="h-5 w-5" />
        <span className="text-[10px] font-bold mt-1">Logout</span>
      </button>
    </nav>
  );
}
