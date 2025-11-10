'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageCircle, Save, TestTube, CheckCircle, XCircle, Loader2, Info, Send, Plus, Trash2, Clock, Zap } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useRouter } from 'next/navigation';

interface WhatsAppSettings {
  apiUrl: string;
  session: string;
  groupId: string; // Kept for backward compatibility, will be migrated to groupIds
  groupIds?: string[]; // New: support multiple groups
  autoExport?: boolean; // Auto export enabled
  exportTime?: string; // Time to export (HH:mm format)
}

interface WhatsAppSettingsClientProps {
  initialSettings: WhatsAppSettings;
}

export function WhatsAppSettings() {
  const router = useRouter();
  
  const [settings, setSettings] = useState<WhatsAppSettings>({
    apiUrl: '',
    session: '',
    groupId: '',
    groupIds: [''],
    autoExport: false,
    exportTime: '16:00',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    details?: any;
  } | null>(null);
  const [sendingTest, setSendingTest] = useState(false);
  const [testSendResult, setTestSendResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await fetch('/api/whatsapp/settings');
      if (response.ok) {
        const data = await response.json();
        const initGroupIds = data.groupIds && data.groupIds.length > 0 
          ? data.groupIds 
          : (data.groupId ? [data.groupId] : ['']);
        
        setSettings({
          ...data,
          groupIds: initGroupIds,
        });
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
      const response = await fetch('/api/whatsapp/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Pengaturan WhatsApp berhasil disimpan!');
        router.refresh();
      } else {
        alert('❌ Gagal menyimpan: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Save error:', error);
      alert('❌ Gagal menyimpan pengaturan');
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    try {
      setTesting(true);
      setTestResult(null);

      const response = await fetch('/api/whatsapp/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const data = await response.json();
      setTestResult(data);
    } catch (error) {
      console.error('Test error:', error);
      setTestResult({
        success: false,
        message: 'Gagal melakukan test koneksi',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleTestSend = async () => {
    try {
      setSendingTest(true);
      setTestSendResult(null);

      const response = await fetch('/api/whatsapp/test-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const data = await response.json();
      
      // Fallback: if HTTP 200 but no explicit success field, assume success
      if (response.ok && data.success === undefined) {
        data.success = true;
        data.message = data.message || '✅ Test message berhasil dikirim ke WhatsApp!';
      }
      
      setTestSendResult(data);
    } catch (error) {
      console.error('Test send error:', error);
      setTestSendResult({
        success: false,
        message: 'Gagal mengirim test message',
      });
    } finally {
      setSendingTest(false);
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
      {/* Auto Export Settings Card */}
      <Card className="bg-white/5 border-white/10 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            Auto Export Laporan ke WhatsApp
          </CardTitle>
          <CardDescription className="text-white/60">
            Kirim laporan harian otomatis ke WhatsApp pada jam yang ditentukan
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Auto Export Toggle */}
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
            <div className="space-y-0.5">
              <Label className="text-white font-medium">Auto Export Enabled</Label>
              <p className="text-sm text-white/50">
                Aktifkan pengiriman otomatis laporan harian
              </p>
            </div>
            <Switch
              checked={settings.autoExport || false}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, autoExport: checked })
              }
            />
          </div>

          {/* Export Time */}
          <div className="space-y-2">
            <Label className="text-white flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Jam Export Otomatis
            </Label>
            <Input
              type="time"
              value={settings.exportTime || '16:00'}
              onChange={(e) => setSettings({ ...settings, exportTime: e.target.value })}
              disabled={!settings.autoExport}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
            />
            <p className="text-xs text-white/50">
              Laporan akan dikirim otomatis setiap hari pada jam ini (format 24 jam)
            </p>
          </div>

          {/* Info Box */}
          <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-blue-300">
                <p className="font-semibold mb-1">Catatan Penting:</p>
                <ul className="list-disc list-inside space-y-1 text-white/70">
                  <li>Pastikan konfigurasi WhatsApp Gateway sudah benar</li>
                  <li>Server harus tetap running untuk auto export bekerja</li>
                  <li>Laporan akan berisi data <strong>hari ini</strong></li>
                  <li>Format export: <strong>Gambar PNG</strong> tabel laporan lengkap</li>
                  <li>Puppeteer digunakan untuk generate PNG</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-green-500 hover:bg-green-600 text-white"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Simpan Pengaturan Auto Export
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Settings Card */}
        <Card className="bg-white/5 border-white/10 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-green-400" />
            Konfigurasi WhatsApp Gateway
          </CardTitle>
          <CardDescription className="text-white/60">
            Atur koneksi ke WhatsApp Gateway untuk fitur auto-send laporan
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* API URL */}
          <div className="space-y-2">
            <Label className="text-white">WhatsApp API URL</Label>
            <Input
              type="url"
              placeholder="http://localhost:5001"
              value={settings.apiUrl}
              onChange={(e) => setSettings({ ...settings, apiUrl: e.target.value })}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
            />
            <p className="text-xs text-white/50">
              Base URL dari WhatsApp Gateway (tanpa trailing slash)
            </p>
          </div>

          {/* Session Name */}
          <div className="space-y-2">
            <Label className="text-white">Session Name</Label>
            <Input
              type="text"
              placeholder="default"
              value={settings.session}
              onChange={(e) => setSettings({ ...settings, session: e.target.value })}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
            />
            <p className="text-xs text-white/50">
              Session name yang sudah dibuat di WhatsApp Gateway
            </p>
          </div>

          {/* Group IDs - Multiple Groups Support */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-white">WhatsApp Group IDs</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  const newGroupIds = [...(settings.groupIds || []), ''];
                  setSettings({ ...settings, groupIds: newGroupIds });
                }}
                className="bg-green-500/20 border-green-500/50 text-green-300 hover:bg-green-500/30"
              >
                <Plus className="w-4 h-4 mr-1" />
                Tambah Group
              </Button>
            </div>
            
            <div className="space-y-2">
              {(settings.groupIds || ['']).map((groupId, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="120363xxxxx@g.us"
                    value={groupId}
                    onChange={(e) => {
                      const newGroupIds = [...(settings.groupIds || [])];
                      newGroupIds[index] = e.target.value;
                      setSettings({ ...settings, groupIds: newGroupIds });
                    }}
                    className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-white/30"
                  />
                  {(settings.groupIds?.length || 0) > 1 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const newGroupIds = settings.groupIds?.filter((_, i) => i !== index);
                        setSettings({ ...settings, groupIds: newGroupIds });
                      }}
                      className="bg-red-500/20 border-red-500/50 text-red-300 hover:bg-red-500/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            
            <p className="text-xs text-white/50">
              Group ID tujuan pengiriman laporan (format: 120363xxxxx@g.us). Bisa tambah multiple groups.
            </p>
          </div>

          {/* Info Box */}
          {/* <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-blue-300">
                <p className="font-semibold mb-1">Cara mendapatkan Group ID:</p>
                <ol className="list-decimal list-inside space-y-1 text-white/70">
                  <li>Buka web.whatsapp.com</li>
                  <li>Pilih group yang diinginkan</li>
                  <li>Check URL: ambil angka setelah "phone="</li>
                  <li>Tambahkan @g.us di belakang</li>
                </ol>
              </div>
            </div>
          </div> */}

          {/* Save Button */}
          <Button
            onClick={handleSave}
            disabled={saving || !settings.apiUrl || !settings.session || !(settings.groupIds && settings.groupIds.length > 0 && settings.groupIds[0])}
            className="w-full bg-green-500 hover:bg-green-600 text-white"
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
        </CardContent>
      </Card>

      {/* Test Connection Card */}
      <Card className="bg-white/5 border-white/10 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <TestTube className="w-5 h-5 text-blue-400" />
            Test Koneksi & Pengiriman
          </CardTitle>
          <CardDescription className="text-white/60">
            Verifikasi konfigurasi dan test pengiriman ke WhatsApp
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Test Connection Button */}
          <div className="space-y-3">
            <Button
              onClick={handleTestConnection}
              disabled={testing || !settings.apiUrl}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white"
              variant="outline"
            >
              {testing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <TestTube className="w-4 h-4 mr-2" />
                  Test Koneksi Gateway
                </>
              )}
            </Button>

            {/* Test Result */}
            {testResult && (
              <div
                className={`p-4 rounded-lg border ${
                  testResult.success
                    ? 'bg-green-500/10 border-green-500/30'
                    : 'bg-red-500/10 border-red-500/30'
                }`}
              >
                <div className="flex items-start gap-2">
                  {testResult.success ? (
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p
                      className={`font-medium ${
                        testResult.success ? 'text-green-300' : 'text-red-300'
                      }`}
                    >
                      {testResult.message}
                    </p>
                    {testResult.details && (
                      <div className="mt-2 space-y-1 text-xs text-white/70">
                        {testResult.details.session && (
                          <p>• Session: {testResult.details.session}</p>
                        )}
                        {testResult.details.status && (
                          <p>• Status: {testResult.details.status}</p>
                        )}
                        {testResult.details.httpCode && (
                          <p>• HTTP Code: {testResult.details.httpCode}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-transparent px-2 text-white/50">Test Pengiriman</span>
            </div>
          </div>

          {/* Test Send Button */}
          <div className="space-y-3">
            <Button
              onClick={handleTestSend}
              disabled={sendingTest || !settings.apiUrl || !settings.session || !(settings.groupIds && settings.groupIds.length > 0 && settings.groupIds[0])}
              className="w-full bg-purple-500 hover:bg-purple-600 text-white"
              variant="outline"
            >
              {sendingTest ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Mengirim Test...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Kirim Test Message ke WhatsApp
                </>
              )}
            </Button>

            {/* Test Send Result */}
            {testSendResult && (
              <div
                className={`p-4 rounded-lg border ${
                  testSendResult.success
                    ? 'bg-green-500/10 border-green-500/30'
                    : 'bg-red-500/10 border-red-500/30'
                }`}
              >
                <div className="flex items-start gap-2">
                  {testSendResult.success ? (
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p
                      className={`font-medium ${
                        testSendResult.success ? 'text-green-300' : 'text-red-300'
                      }`}
                    >
                      {testSendResult.message}
                    </p>
                    {testSendResult.success && (
                      <p className="mt-1 text-xs text-white/70">
                        Check WhatsApp Group untuk melihat pesan test!
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Guide Link */}
          <div className="pt-4 border-t border-white/10">
            <p className="text-xs text-white/50 text-center">
              Butuh bantuan? Lihat{' '}
              <a
                href="/docs/whatsapp-setup"
                className="text-blue-400 hover:underline"
              >
                Panduan Setup WhatsApp
              </a>
            </p>
          </div>
        </CardContent>
      </Card>

      </div>

      {/* Usage Guide Card */}
      {/* <Card className="bg-white/5 border-white/10 backdrop-blur lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-white">📖 Cara Menggunakan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-white/70">
            <div className="space-y-3">
              <h4 className="font-semibold text-white">Setup Awal:</h4>
              <ol className="list-decimal list-inside space-y-2">
                <li>Install & jalankan WhatsApp Gateway</li>
                <li>Buat session dan scan QR code</li>
                <li>Join bot ke WhatsApp Group</li>
                <li>Dapatkan Group ID dari group</li>
                <li>Masukkan konfigurasi di form</li>
                <li>Klik "Simpan Pengaturan"</li>
              </ol>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-white">Testing:</h4>
              <ol className="list-decimal list-inside space-y-2">
                <li>Klik "Test Koneksi Gateway" untuk verify API accessible</li>
                <li>Klik "Kirim Test Message" untuk test actual send</li>
                <li>Check WhatsApp Group untuk konfirmasi</li>
                <li>Jika berhasil, fitur auto-send siap digunakan!</li>
              </ol>
            </div>
          </div>

          <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <p className="text-sm text-yellow-300">
              💡 <strong>Tips:</strong> Setelah konfigurasi berhasil, fitur "Kirim ke WhatsApp" 
              akan otomatis aktif di halaman Export Laporan untuk mengirim screenshot tabel 
              laporan langsung ke WhatsApp Group.
            </p>
          </div>
        </CardContent>
      </Card> */}
    </div>
  );
}
