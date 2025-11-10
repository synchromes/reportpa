'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MultiSelect } from '@/components/ui/multi-select';
import { Loader2, X, Save, ArrowLeft, Image as ImageIcon, Clock, Camera } from 'lucide-react';
import { showSuccess, showError, showWarning } from '@/lib/toast';

const TRANSMISI_BRANDS = ['Rohde & Schwarz', 'Plisch', 'Nec', 'Transcast'];
const MITRA_MUX_OPTIONS = ['MDTV', 'RTV', 'RCTI', 'Ruai TV', 'Sinpo TV', 'Pon TV'];
const STATUS_PA_OPTIONS = [
  { value: 'Normal', label: 'Normal' },
  { value: '1F', label: '1F (1 Amplifier Fault)' },
  { value: '2F', label: '2F (2 Amplifier Fault)' },
  { value: '3F', label: '3F (3 Amplifier Fault)' },
  { value: '4F', label: '4F (4 Amplifier Fault)' },
];

export function CreateReportForm() {
  const router = useRouter();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [photoPaths, setPhotoPaths] = useState<string[]>([]);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const MAX_PHOTOS = 5;

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Load saved preferences from localStorage
  useEffect(() => {
    const savedTransmisi = localStorage.getItem('lastTransmisiBrand');
    const savedMitraMux = localStorage.getItem('lastMitraMux');
    
    if (savedTransmisi) {
      setFormData(prev => ({ ...prev, transmisiBrand: savedTransmisi }));
    }
    if (savedMitraMux) {
      try {
        setFormData(prev => ({ ...prev, mitraMux: JSON.parse(savedMitraMux) }));
      } catch (e) {
        console.error('Error parsing saved mitraMux', e);
      }
    }
  }, []);

  const [formData, setFormData] = useState({
    transmisiBrand: '',
    statusMux: 'Normal',
    statusPa: 'Normal',
    exiter: 'A',
    powerNominal: '',
    powerReal: '',
    temperaturePa: '',
    serviceDisrupted: false,
    disruptionTime: '',
    disruptionDuration: '',
    disruptionDescription: '',
    mitraMux: [] as string[],
    notes: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Check total limit
    if (photoPaths.length + files.length > MAX_PHOTOS) {
      showWarning(`Maksimal ${MAX_PHOTOS} foto. Saat ini sudah ada ${photoPaths.length} foto.`);
      return;
    }

    // Process each file
    const newPreviews: string[] = [];
    const newPaths: string[] = [];

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        // Validate file type
        if (!file.type.startsWith('image/')) {
          showWarning(`File ${file.name} bukan gambar, dilewati`);
          continue;
        }

        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
          showWarning(`File ${file.name} terlalu besar (max 5MB), dilewati`);
          continue;
        }

        // Show preview
        const reader = new FileReader();
        await new Promise((resolve) => {
          reader.onload = (e) => {
            newPreviews.push(e.target?.result as string);
            resolve(null);
          };
          reader.readAsDataURL(file);
        });

        // Upload file
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Upload failed');
        }

        const result = await response.json();
        newPaths.push(result.path);
      }

      // Update state with new photos
      setPhotoPreviews(prev => [...prev, ...newPreviews]);
      setPhotoPaths(prev => [...prev, ...newPaths]);
      
      // Reset input
      e.target.value = '';
    } catch (error) {
      console.error('Upload error:', error);
      showError(error instanceof Error ? error.message : 'Upload gagal');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index: number) => {
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
    setPhotoPaths(prev => prev.filter((_, i) => i !== index));
  };

  const handleMitraMuxChange = (value: string[]) => {
    setFormData(prev => ({ ...prev, mitraMux: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Check time restriction and calculate isLate
      let isLate = false;
      const timeCheck = await fetch('/api/settings/report-time');
      if (timeCheck.ok) {
        const timeSettings = await timeCheck.json();
        
        if (timeSettings.enabled) {
          const now = new Date();
          const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
          
          if (currentTime < timeSettings.start || currentTime > timeSettings.end) {
            isLate = true;
            // Just mark as late, no confirmation dialog needed
          }
        }
      }

      // Validation
      if (!formData.transmisiBrand) {
        showWarning('Mohon pilih Transmisi Brand');
        setLoading(false);
        return;
      }

      if (!formData.powerNominal || !formData.powerReal || !formData.temperaturePa) {
        showWarning('Mohon isi semua field power dan temperature');
        setLoading(false);
        return;
      }

      if (photoPaths.length === 0) {
        showWarning('Minimal 1 foto wajib diunggah');
        setLoading(false);
        return;
      }

      if (formData.serviceDisrupted && !formData.disruptionDescription) {
        showWarning('Mohon isi keterangan gangguan');
        setLoading(false);
        return;
      }

      // Save preferences to localStorage
      localStorage.setItem('lastTransmisiBrand', formData.transmisiBrand);
      localStorage.setItem('lastMitraMux', JSON.stringify(formData.mitraMux));

      const payload = {
        reportDate: currentDateTime.toISOString().split('T')[0],
        reportTime: currentDateTime.toISOString(),
        transmisiBrand: formData.transmisiBrand,
        statusMux: formData.statusMux,
        statusPa: formData.statusPa,
        exiter: formData.exiter,
        powerNominal: parseFloat(formData.powerNominal),
        powerReal: parseFloat(formData.powerReal),
        temperaturePa: parseFloat(formData.temperaturePa),
        serviceDisrupted: formData.serviceDisrupted,
        disruptionTime: formData.disruptionTime || null,
        disruptionDuration: formData.disruptionDuration ? parseInt(formData.disruptionDuration) : null,
        disruptionDescription: formData.disruptionDescription || null,
        mitraMux: formData.mitraMux,
        photo: photoPaths[0], // First photo for backward compatibility
        photos: photoPaths, // All photos
        isLate, // Late report flag
        notes: formData.notes || null,
      };

      console.log('Submitting payload:', payload);
      
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('API Error Response:', errorData);
        throw new Error(errorData.error || 'Failed to create report');
      }

      showSuccess('Laporan berhasil dibuat!');
      router.push('/petugas/dashboard');
      router.refresh();
    } catch (error) {
      console.error('Submit error:', error);
      if (error instanceof Error) {
        showError(`Gagal membuat laporan: ${error.message}`);
      } else {
        showError('Gagal membuat laporan. Silakan coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (date: Date) => {
    return date.toLocaleString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            📝 Form Laporan Temperature PA
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Info Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <div>
              <p className="text-sm text-white/70">Petugas</p>
              <p className="text-white font-medium">{session?.user.name}</p>
            </div>
            <div>
              <p className="text-sm text-white/70">Lokasi</p>
              <p className="text-white font-medium">{session?.user.locationName}</p>
            </div>
          </div>

          {/* Real-time Date & Time Display */}
          <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-green-400" />
              <Label className="text-white font-semibold">Waktu Laporan (Real-time)</Label>
            </div>
            <p className="text-white text-lg font-mono" suppressHydrationWarning>
              {formatDateTime(currentDateTime)}
            </p>
            <p className="text-white/70 text-xs mt-1">
              Waktu ini akan otomatis tersimpan saat laporan dibuat
            </p>
          </div>

          {/* Transmisi Brand */}
          <div>
            <Label className="text-white">Transmisi Brand *</Label>
            <select
              name="transmisiBrand"
              value={formData.transmisiBrand}
              onChange={(e) => handleSelectChange('transmisiBrand', e.target.value)}
              required
              className="w-full h-10 mt-1 rounded-md border px-3 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white cursor-pointer hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 [&>option]:bg-slate-800 [&>option]:text-white"
            >
              <option value="">Pilih Transmisi Brand</option>
              {TRANSMISI_BRANDS.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-white">Status MUX *</Label>
              <select
                name="statusMux"
                value={formData.statusMux}
                onChange={(e) => handleSelectChange('statusMux', e.target.value)}
                required
                className="w-full h-10 mt-1 rounded-md border px-3 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white cursor-pointer hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 [&>option]:bg-slate-800 [&>option]:text-white"
              >
                <option value="Normal">Normal</option>
                <option value="Abnormal">Abnormal</option>
                <option value="Off">Off</option>
              </select>
            </div>
            <div>
              <Label className="text-white">Status PA (Alarm) *</Label>
              <select
                name="statusPa"
                value={formData.statusPa}
                onChange={(e) => handleSelectChange('statusPa', e.target.value)}
                required
                className="w-full h-10 mt-1 rounded-md border px-3 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white cursor-pointer hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 [&>option]:bg-slate-800 [&>option]:text-white"
              >
                {STATUS_PA_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-white/50 mt-1">F = Jumlah Amplifier Fault</p>
            </div>
          </div>

          {/* Mitra Mux - Multi Select */}
          <div>
            <Label className="text-white">Mitra Mux *</Label>
            <MultiSelect
              options={MITRA_MUX_OPTIONS}
              value={formData.mitraMux}
              onChange={handleMitraMuxChange}
              placeholder="Pilih Mitra Mux (bisa lebih dari satu)"
              className="mt-1"
            />
            <p className="text-xs text-white/50 mt-1">
              Pilihan terakhir akan tersimpan otomatis untuk memudahkan input berikutnya
            </p>
          </div>

          {/* Technical Data */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-white">Exiter *</Label>
              <select
                name="exiter"
                value={formData.exiter}
                onChange={(e) => handleSelectChange('exiter', e.target.value)}
                required
                className="w-full h-10 mt-1 rounded-md border px-3 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white cursor-pointer hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 [&>option]:bg-slate-800 [&>option]:text-white"
              >
                <option value="A">A</option>
                <option value="B">B</option>
              </select>
            </div>
            <div>
              <Label className="text-white">Power Nominal (W) *</Label>
              <Input
                type="number"
                step="0.01"
                name="powerNominal"
                value={formData.powerNominal}
                onChange={handleInputChange}
                placeholder="0.00"
                required
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-white">Power Real (W) *</Label>
              <Input
                type="number"
                step="0.01"
                name="powerReal"
                value={formData.powerReal}
                onChange={handleInputChange}
                placeholder="0.00"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-white">Temperature PA (°C) *</Label>
              <Input
                type="number"
                step="0.1"
                name="temperaturePa"
                value={formData.temperaturePa}
                onChange={handleInputChange}
                placeholder="0.0"
                required
                className="mt-1"
              />
            </div>
          </div>

          {/* Service Disruption */}
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="serviceDisrupted"
                name="serviceDisrupted"
                checked={formData.serviceDisrupted}
                onChange={handleInputChange}
                className="w-4 h-4 rounded border-white/30 bg-white/10 text-blue-500 focus:ring-2 focus:ring-blue-500"
              />
              <Label htmlFor="serviceDisrupted" className="text-white cursor-pointer">
                Ada Gangguan Siaran
              </Label>
            </div>

            {formData.serviceDisrupted && (
              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-white">Waktu Gangguan</Label>
                    <Input
                      type="datetime-local"
                      name="disruptionTime"
                      value={formData.disruptionTime}
                      onChange={handleInputChange}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-white">Durasi Gangguan (menit)</Label>
                    <Input
                      type="number"
                      name="disruptionDuration"
                      value={formData.disruptionDuration}
                      onChange={handleInputChange}
                      placeholder="0"
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-white">Keterangan Gangguan *</Label>
                  <textarea
                    name="disruptionDescription"
                    value={formData.disruptionDescription}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Jelaskan detail gangguan yang terjadi..."
                    required
                    className="w-full mt-1 rounded-md border px-3 py-2 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white placeholder:text-white/50 hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Photo Upload - Multiple Photos */}
          <div>
            <Label className="text-white">Foto * (Wajib, Max {MAX_PHOTOS} foto)</Label>
            <div className="mt-2">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {/* Display uploaded photos */}
                {photoPreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview}
                      alt={`Foto ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border border-white/20"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => removePhoto(index)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                    <span className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                      {index + 1}/{photoPaths.length}
                    </span>
                  </div>
                ))}

                {/* Add Photo Button */}
                {photoPaths.length < MAX_PHOTOS && (
                  <label className="border-2 border-dashed border-white/30 rounded-lg h-32 flex flex-col items-center justify-center cursor-pointer hover:border-white/50 hover:bg-white/5 transition-colors">
                    {uploading ? (
                      <>
                        <Loader2 className="w-8 h-8 text-white/50 animate-spin mb-2" />
                        <span className="text-white/70 text-xs">Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Camera className="w-8 h-8 text-white/50 mb-2" />
                        <span className="text-white/70 text-sm">Tambah Foto</span>
                        <span className="text-white/50 text-xs mt-1">{photoPaths.length}/{MAX_PHOTOS}</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
              <p className="text-xs text-white/50 mt-2">
                PNG, JPG, WebP (Max 5MB per foto). Bisa pilih multiple foto sekaligus.
              </p>
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label className="text-white">Catatan (Optional)</Label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows={4}
              placeholder="Tambahkan catatan atau keterangan tambahan..."
              className="w-full mt-1 rounded-md border px-3 py-2 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white placeholder:text-white/50 hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Batal
            </Button>
            <Button
              type="submit"
              disabled={loading || uploading}
              className="bg-blue-500 hover:bg-blue-600 flex-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Simpan Laporan
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
