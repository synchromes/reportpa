'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Download, FileSpreadsheet, FileText, Image, Loader2 } from 'lucide-react';

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  onExport: (format: 'excel' | 'pdf' | 'image', dateFrom: string, dateTo: string, allData: boolean, sendToWhatsApp?: boolean) => Promise<void>;
}

export function ExportDialog({ open, onClose, onExport }: ExportDialogProps) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [allData, setAllData] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [format, setFormat] = useState<'excel' | 'pdf' | 'image'>('excel');
  const [sendToWhatsApp, setSendToWhatsApp] = useState(false);

  const handleExport = async () => {
    try {
      setExporting(true);
      await onExport(format, dateFrom, dateTo, allData, sendToWhatsApp);
      onClose();
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setExporting(false);
    }
  };

  const handleClose = () => {
    if (!exporting) {
      setDateFrom('');
      setDateTo('');
      setAllData(false);
      setFormat('excel');
      setSendToWhatsApp(false);
      onClose();
    }
  };

  const getFormatInfo = () => {
    switch (format) {
      case 'excel':
        return { label: 'Excel', ext: '.xlsx', color: 'green' };
      case 'pdf':
        return { label: 'PDF', ext: '.pdf', color: 'red' };
      case 'image':
        return { label: 'Image/WhatsApp', ext: '.png', color: 'blue' };
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] bg-slate-900 border-white/20">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export Laporan
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Format Selection */}
          <div className="space-y-2">
            <Label className="text-white text-sm">Format Export</Label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setFormat('excel')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  format === 'excel'
                    ? 'border-green-500 bg-green-500/20'
                    : 'border-white/20 bg-white/5 hover:bg-white/10'
                }`}
              >
                <FileSpreadsheet className={`w-8 h-8 mx-auto mb-2 ${format === 'excel' ? 'text-green-400' : 'text-white/50'}`} />
                <p className={`text-sm font-medium ${format === 'excel' ? 'text-white' : 'text-white/70'}`}>Excel</p>
                <p className="text-xs text-white/50 mt-1">.xlsx</p>
              </button>

              <button
                onClick={() => setFormat('pdf')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  format === 'pdf'
                    ? 'border-red-500 bg-red-500/20'
                    : 'border-white/20 bg-white/5 hover:bg-white/10'
                }`}
              >
                <FileText className={`w-8 h-8 mx-auto mb-2 ${format === 'pdf' ? 'text-red-400' : 'text-white/50'}`} />
                <p className={`text-sm font-medium ${format === 'pdf' ? 'text-white' : 'text-white/70'}`}>PDF</p>
                <p className="text-xs text-white/50 mt-1">.pdf</p>
              </button>

              <button
                onClick={() => setFormat('image')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  format === 'image'
                    ? 'border-blue-500 bg-blue-500/20'
                    : 'border-white/20 bg-white/5 hover:bg-white/10'
                }`}
              >
                <Image className={`w-8 h-8 mx-auto mb-2 ${format === 'image' ? 'text-blue-400' : 'text-white/50'}`} />
                <p className={`text-sm font-medium ${format === 'image' ? 'text-white' : 'text-white/70'}`}>Image</p>
                <p className="text-xs text-white/50 mt-1">.png</p>
              </button>
            </div>
            {format === 'image' && (
              <p className="text-yellow-300 text-xs mt-2">
                💬 Format tabel rekap untuk WhatsApp - hanya export data tanggal terpilih
              </p>
            )}
          </div>

          {/* WhatsApp Send Checkbox - Only for Image format */}
          {format === 'image' && (
            <div className="flex items-center space-x-2 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
              <input
                type="checkbox"
                id="sendToWhatsApp"
                checked={sendToWhatsApp}
                onChange={(e) => setSendToWhatsApp(e.target.checked)}
                className="w-4 h-4 rounded border-green-400/30 bg-white/10 text-green-500 focus:ring-2 focus:ring-green-500"
              />
              <label htmlFor="sendToWhatsApp" className="text-white text-sm cursor-pointer flex-1">
                📱 Kirim langsung ke WhatsApp setelah export
              </label>
            </div>
          )}

          {/* All Data Checkbox */}
          <div className="flex items-center space-x-2 p-3 bg-white/5 rounded-lg border border-white/10">
            <input
              type="checkbox"
              id="allData"
              checked={allData}
              onChange={(e) => {
                setAllData(e.target.checked);
                if (e.target.checked) {
                  setDateFrom('');
                  setDateTo('');
                }
              }}
              className="w-4 h-4 rounded border-white/30 bg-white/10 text-blue-500 focus:ring-2 focus:ring-blue-500"
            />
            <label htmlFor="allData" className="text-white text-sm cursor-pointer flex-1">
              Export semua data (tanpa filter tanggal)
            </label>
          </div>

          {/* Date Range */}
          {!allData && (
            <div className="space-y-3 p-3 bg-white/5 rounded-lg border border-white/10">
              <p className="text-white/70 text-xs">Filter Tanggal:</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-white text-xs">Dari Tanggal</Label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="mt-1 h-9 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-white text-xs">Sampai Tanggal</Label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="mt-1 h-9 text-sm"
                  />
                </div>
              </div>
              {!dateFrom && !dateTo && (
                <p className="text-yellow-400 text-xs">
                  ⚠️ Jika tanggal kosong, akan menggunakan filter tanggal yang aktif di halaman
                </p>
              )}
            </div>
          )}

          {/* Info */}
          <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <p className="text-blue-300 text-xs">
              {format === 'image' ? (
                <>ℹ️ Export image hanya untuk tanggal terpilih, menampilkan SEMUA lokasi dengan color coding</>
              ) : (
                <>ℹ️ Export akan menggunakan filter yang aktif (lokasi, petugas, status, dll)
                {format === 'pdf' && ' dan temperature analytics chart'}</>
              )}
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            onClick={handleClose}
            variant="outline"
            disabled={exporting}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            Batal
          </Button>
          <Button
            onClick={handleExport}
            disabled={exporting || (format === 'image' && !dateFrom)}
            className={`${
              format === 'excel' 
                ? 'bg-green-500 hover:bg-green-600' 
                : format === 'pdf'
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-blue-500 hover:bg-blue-600'
            } text-white`}
          >
            {exporting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Export {getFormatInfo().label}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
