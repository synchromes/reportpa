'use client';

import { signOut, useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { LogOut, User, Menu } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ThemeSelector } from './ThemeSelector';

export function Navbar() {
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = session?.user?.role === 'admin';

  const adminLinks = [
    { href: '/admin/dashboard', label: 'Dashboard' },
    { href: '/admin/users', label: 'Petugas' },
    { href: '/admin/locations', label: 'Lokasi' },
    { href: '/admin/reports', label: 'Laporan' },
    { href: '/admin/activities', label: 'Aktivitas' },
    { href: '/admin/settings', label: 'Settings' },
  ];

  const petugasLinks = [
    { href: '/petugas/dashboard', label: 'Dashboard' },
    { href: '/petugas/reports/create', label: 'Buat Laporan' },
    { href: '/petugas/reports', label: 'Laporan Saya' },
  ];

  const links = isAdmin ? adminLinks : petugasLinks;

  return (
    <nav className="glass-card backdrop-blur-xl bg-white/10 border-white/20 mb-4 sm:mb-6 w-full relative z-[9997]">
      <div className="px-3 sm:px-6 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-8 flex-1 min-w-0">
            <h2 className="text-base sm:text-xl font-bold text-white whitespace-nowrap">SiLarash</h2>
            
            <div className="hidden lg:flex items-center gap-1 flex-wrap">
              {links.map((link) => (
                <Link key={link.href} href={link.href}>
                  <Button variant="ghost" className="text-white hover:bg-white/10">
                    {link.label}
                  </Button>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <div className="hidden md:flex items-center gap-2 text-white">
              <User className="w-4 h-4" />
              <span className="text-sm">{session?.user?.name}</span>
              <span className="text-xs text-white/60">({session?.user?.role})</span>
            </div>

            {/* Theme Selector - Desktop */}
            <div className="hidden sm:block">
              <ThemeSelector />
            </div>

            <Button
              variant="destructive"
              size="sm"
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="bg-red-500/20 text-white border border-red-500/50 hover:bg-red-500/30 text-xs md:text-sm"
            >
              <LogOut className="w-3 h-3 md:w-4 md:h-4 md:mr-2" />
              <span className="hidden sm:inline">Keluar</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden text-white p-1.5 sm:p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden mt-4 pt-4 border-t border-white/20 space-y-4">
            {/* User Info */}
            <div className="flex items-center gap-2 text-white px-3 py-2 bg-white/5 rounded-lg">
              <User className="w-4 h-4" />
              <div className="flex-1">
                <div className="text-sm font-medium">{session?.user?.name}</div>
                <div className="text-xs text-white/60 capitalize">{session?.user?.role}</div>
              </div>
            </div>

            {/* Theme Selector - Mobile */}
            <div className="sm:hidden px-3">
              <div className="text-white/70 text-xs mb-2">Pilih Tema:</div>
              <ThemeSelector />
            </div>

            {/* Menu Links */}
            <div className="flex flex-col gap-2">
              {links.map((link) => (
                <Link key={link.href} href={link.href}>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-white hover:bg-white/10"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
