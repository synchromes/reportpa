'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Palette, Check, Sun, Moon, Minimize2, Tv } from 'lucide-react';
import { useTheme, ThemeType } from '@/contexts/ThemeContext';
import { showSuccess } from '@/lib/toast';

const themes = [
  {
    id: 'light' as ThemeType,
    name: 'Light',
    icon: Sun,
  },
  {
    id: 'dark' as ThemeType,
    name: 'Dark',
    icon: Moon,
  },
  {
    id: 'minimalist' as ThemeType,
    name: 'Minimalist',
    icon: Minimize2,
  },
  {
    id: 'tvri' as ThemeType,
    name: 'TVRI',
    icon: Tv,
  },
];

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const handleThemeChange = (themeId: ThemeType) => {
    setTheme(themeId);
    showSuccess(`Tema berhasil diubah ke ${themes.find(t => t.id === themeId)?.name}!`);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      {/* Theme Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="text-white hover:bg-white/10 relative"
        title="Pilih Tema"
      >
        <Palette className="w-4 h-4" />
      </Button>

      {/* Theme Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[9998]"
            onClick={() => setIsOpen(false)}
          />

          {/* Menu */}
          <div className="absolute right-0 top-full mt-2 z-[9999] w-48 theme-dropdown rounded-lg shadow-xl p-2">
            <div className="theme-dropdown-header text-xs px-3 py-2 border-b mb-2">
              Pilih Tema
            </div>
            {themes.map((themeOption) => {
              const Icon = themeOption.icon;
              const isActive = theme === themeOption.id;

              return (
                <button
                  key={themeOption.id}
                  onClick={() => handleThemeChange(themeOption.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left theme-dropdown-item ${
                    isActive ? 'theme-dropdown-item-active' : ''
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="flex-1 text-sm font-medium">
                    {themeOption.name}
                  </span>
                  {isActive && (
                    <Check className="w-4 h-4" />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
