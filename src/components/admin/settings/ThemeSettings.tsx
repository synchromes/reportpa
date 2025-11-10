'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Palette, Check, Sun, Moon, Minimize2, Tv } from 'lucide-react';
import { useTheme, ThemeType } from '@/contexts/ThemeContext';
import { showSuccess } from '@/lib/toast';

const themes = [
  {
    id: 'light' as ThemeType,
    name: 'Light',
    description: 'Tema terang dengan warna cerah',
    icon: Sun,
    preview: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 50%, #f1f5f9 100%)',
    textColor: '#1e293b',
  },
  {
    id: 'dark' as ThemeType,
    name: 'Dark',
    description: 'Tema gelap dengan gradasi ungu',
    icon: Moon,
    preview: 'linear-gradient(135deg, #0f172a 0%, #5b21b6 50%, #0f172a 100%)',
    textColor: '#ffffff',
  },
  {
    id: 'minimalist' as ThemeType,
    name: 'Modern Minimalist',
    description: 'Tema minimalis modern dengan warna netral',
    icon: Minimize2,
    preview: 'linear-gradient(135deg, #fafafa 0%, #f5f5f5 50%, #fafafa 100%)',
    textColor: '#171717',
  },
  {
    id: 'tvri' as ThemeType,
    name: 'TVRI',
    description: 'Tema dengan warna resmi logo TVRI (Biru Navy)',
    icon: Tv,
    preview: 'linear-gradient(135deg, #1b365d 0%, #2c4f7c 50%, #1b365d 100%)',
    textColor: '#ffffff',
  },
];

export function ThemeSettings() {
  const { theme, setTheme } = useTheme();
  const [selectedPreview, setSelectedPreview] = useState<ThemeType | null>(null);

  const handleThemeChange = (themeId: ThemeType) => {
    setTheme(themeId);
    showSuccess(`Tema berhasil diubah ke ${themes.find(t => t.id === themeId)?.name}!`);
  };

  return (
    <div className="space-y-6">
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Pengaturan Tema
          </CardTitle>
          <CardDescription className="text-white/70">
            Pilih tema tampilan aplikasi sesuai preferensi Anda
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Info Alert */}
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <p className="text-sm text-blue-300 font-medium mb-1">
              ℹ️ Tentang Tema
            </p>
            <p className="text-xs text-blue-200/70">
              Tema akan disimpan secara otomatis dan diterapkan di seluruh aplikasi.
              Pilihan tema Anda akan tersimpan dan berlaku saat login berikutnya.
            </p>
          </div>

          {/* Current Theme */}
          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
            <p className="text-white/70 text-sm mb-2">Tema Aktif:</p>
            <div className="flex items-center gap-3">
              {themes.find(t => t.id === theme)?.icon && (
                <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-white/10">
                  {(() => {
                    const Icon = themes.find(t => t.id === theme)!.icon;
                    return <Icon className="w-5 h-5 text-white" />;
                  })()}
                </div>
              )}
              <div>
                <p className="text-white font-medium">
                  {themes.find(t => t.id === theme)?.name}
                </p>
                <p className="text-white/60 text-xs">
                  {themes.find(t => t.id === theme)?.description}
                </p>
              </div>
            </div>
          </div>

          {/* Theme Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {themes.map((themeOption) => {
              const Icon = themeOption.icon;
              const isActive = theme === themeOption.id;
              const isPreview = selectedPreview === themeOption.id;

              return (
                <button
                  key={themeOption.id}
                  onClick={() => handleThemeChange(themeOption.id)}
                  onMouseEnter={() => setSelectedPreview(themeOption.id)}
                  onMouseLeave={() => setSelectedPreview(null)}
                  className={`relative p-4 rounded-lg border-2 transition-all text-left group ${
                    isActive
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-white/10 hover:border-white/30 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  {/* Active Checkmark */}
                  {isActive && (
                    <div className="absolute top-3 right-3 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}

                  {/* Theme Preview */}
                  <div
                    className="w-full h-20 rounded-lg mb-3 relative overflow-hidden"
                    style={{
                      background: themeOption.preview,
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Icon className="w-8 h-8" style={{ color: themeOption.textColor, opacity: 0.5 }} />
                    </div>
                    
                    {/* Hover overlay */}
                    {isPreview && !isActive && (
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <span className="text-white text-sm font-medium">
                          Klik untuk terapkan
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Theme Info */}
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      isActive ? 'bg-blue-500/20' : 'bg-white/10 group-hover:bg-white/20'
                    }`}>
                      <Icon className={`w-5 h-5 ${isActive ? 'text-blue-300' : 'text-white'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-semibold mb-1 ${
                        isActive ? 'text-blue-300' : 'text-white'
                      }`}>
                        {themeOption.name}
                      </h3>
                      <p className="text-white/60 text-xs leading-relaxed">
                        {themeOption.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Theme Features */}
          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
            <p className="text-white font-medium mb-3 text-sm">Fitur Tema:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-2">
                <div className="w-5 h-5 rounded bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-green-400" />
                </div>
                <div>
                  <p className="text-white text-sm">Auto Save</p>
                  <p className="text-white/50 text-xs">Tersimpan otomatis</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-5 h-5 rounded bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-green-400" />
                </div>
                <div>
                  <p className="text-white text-sm">Instant Apply</p>
                  <p className="text-white/50 text-xs">Langsung diterapkan</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-5 h-5 rounded bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-green-400" />
                </div>
                <div>
                  <p className="text-white text-sm">Persistent</p>
                  <p className="text-white/50 text-xs">Tetap saat login ulang</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-5 h-5 rounded bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-3 h-3 text-green-400" />
                </div>
                <div>
                  <p className="text-white text-sm">Responsive</p>
                  <p className="text-white/50 text-xs">Optimal di semua device</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Guide */}
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white text-base">
            💡 Panduan Penggunaan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-white/70">
          <div className="flex gap-3">
            <span className="text-white/50">1.</span>
            <p>
              <span className="font-medium text-white">Klik kartu tema</span> yang Anda inginkan
            </p>
          </div>
          <div className="flex gap-3">
            <span className="text-white/50">2.</span>
            <p>
              Tema akan <span className="font-medium text-white">langsung diterapkan</span> ke seluruh aplikasi
            </p>
          </div>
          <div className="flex gap-3">
            <span className="text-white/50">3.</span>
            <p>
              Hover kartu tema untuk <span className="font-medium text-white">melihat preview</span>
            </p>
          </div>
          <div className="flex gap-3">
            <span className="text-white/50">4.</span>
            <p>
              Tema akan <span className="font-medium text-white">tersimpan otomatis</span> di browser Anda
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
