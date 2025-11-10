'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Save, Loader2, Info } from 'lucide-react';
import { showSuccess, showError, showWarning } from '@/lib/toast';

export function TimeSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('17:00');

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await fetch('/api/settings/report-time');
      if (response.ok) {
        const data = await response.json();
        setEnabled(data.enabled);
        setStartTime(data.start);
        setEndTime(data.end);
      }
    } catch (error) {
      console.error('Load settings error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Validation
      if (!startTime || !endTime) {
        showWarning('Jam mulai dan jam akhir harus diisi');
        return;
      }

      // Compare times
      if (enabled && startTime >= endTime) {
        showWarning('Jam mulai harus lebih awal dari jam akhir');
        return;
      }

      const response = await fetch('/api/settings/report-time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled, start: startTime, end: endTime }),
      });

      const data = await response.json();

      if (response.ok) {
        showSuccess('Pengaturan jam pelaporan berhasil disimpan!');
      } else {
        showError('Gagal menyimpan: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Save error:', error);
      showError('Gagal menyimpan pengaturan');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 text-white/50 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Pengaturan Jam Pelaporan
          </CardTitle>
          <CardDescription className="text-white/70">
            Atur jam operasional untuk pelaporan temperature PA
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Info Alert */}
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
            <div className="space-y-1">
              <p className="text-sm text-blue-300 font-medium">
                Tentang Batasan Jam Pelaporan
              </p>
              <p className="text-xs text-blue-200/70">
                Petugas hanya dapat membuat laporan pada rentang jam yang ditentukan.
                Fitur ini dapat dinonaktifkan jika ingin mengizinkan pelaporan kapan saja.
              </p>
            </div>
          </div>

          {/* Enable/Disable Toggle */}
          <div className="flex items-start justify-between gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
            <div className="flex-1">
              <Label className="text-white font-medium">Aktifkan Batasan Jam</Label>
              <p className="text-xs text-white/50 mt-1">
                Petugas hanya bisa melapor pada jam yang ditentukan
              </p>
            </div>
            <Switch
              checked={enabled}
              onCheckedChange={setEnabled}
              className="data-[state=checked]:bg-green-500"
            />
          </div>

          {/* Time Settings (shown when enabled) */}
          {enabled && (
            <div className="space-y-4 p-4 bg-white/5 rounded-lg border border-white/10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Start Time */}
                <div className="space-y-2">
                  <Label className="text-white">
                    Jam Mulai <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="bg-white/5 border-white/10 text-white"
                    required
                  />
                  <p className="text-xs text-white/50">
                    Jam paling awal untuk melapor
                  </p>
                </div>

                {/* End Time */}
                <div className="space-y-2">
                  <Label className="text-white">
                    Jam Akhir <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="bg-white/5 border-white/10 text-white"
                    required
                  />
                  <p className="text-xs text-white/50">
                    Jam paling akhir untuk melapor
                  </p>
                </div>
              </div>

              {/* Preview */}
              <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <p className="text-sm text-yellow-300 font-medium mb-1">
                  ⚠️ Rentang Waktu Pelaporan
                </p>
                <p className="text-sm text-yellow-200/70">
                  Petugas hanya dapat membuat laporan antara pukul{' '}
                  <span className="font-bold text-yellow-300">{startTime}</span>
                  {' '}sampai{' '}
                  <span className="font-bold text-yellow-300">{endTime}</span>
                </p>
              </div>
            </div>
          )}

          {/* Disabled State Info */}
          {!enabled && (
            <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
              <p className="text-sm text-green-300 font-medium mb-1">
                ✅ Pelaporan Tanpa Batasan Waktu
              </p>
              <p className="text-sm text-green-200/70">
                Petugas dapat membuat laporan kapan saja tanpa batasan jam.
              </p>
            </div>
          )}

          {/* Save Button */}
          <div className="flex justify-end pt-4 border-t border-white/10">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-green-600 hover:bg-green-700"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Simpan Pengaturan
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Usage Instructions */}
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white text-base">
            💡 Cara Penggunaan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-white/70">
          <div className="flex gap-3">
            <span className="text-white/50">1.</span>
            <p>
              <span className="font-medium text-white">Aktifkan toggle</span> untuk membatasi jam pelaporan
            </p>
          </div>
          <div className="flex gap-3">
            <span className="text-white/50">2.</span>
            <p>
              <span className="font-medium text-white">Atur jam mulai dan jam akhir</span> sesuai jam operasional
            </p>
          </div>
          <div className="flex gap-3">
            <span className="text-white/50">3.</span>
            <p>
              <span className="font-medium text-white">Klik Simpan</span> untuk menerapkan pengaturan
            </p>
          </div>
          <div className="flex gap-3">
            <span className="text-white/50">4.</span>
            <p>
              Petugas akan melihat error jika mencoba melapor di luar jam yang ditentukan
            </p>
          </div>
          <div className="flex gap-3">
            <span className="text-white/50">5.</span>
            <p>
              <span className="font-medium text-white">Nonaktifkan toggle</span> jika ingin mengizinkan pelaporan kapan saja
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
