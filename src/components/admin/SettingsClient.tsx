'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageCircle, Clock, Settings as SettingsIcon, Palette } from 'lucide-react';
import { WhatsAppSettings } from './settings/WhatsAppSettings';
import { TimeSettings } from './settings/TimeSettings';
import { ThemeSettings } from './settings/ThemeSettings';

export function SettingsClient() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-white/70 mt-1">
          Konfigurasi sistem dan aplikasi
        </p>
      </div>

      <Tabs defaultValue="whatsapp" className="w-full">
        <TabsList className="bg-white/5 border border-white/10 flex flex-wrap justify-start gap-2 h-auto p-2">
          {/* <TabsTrigger 
            value="theme" 
            className="data-[state=active]:bg-white/10 data-[state=active]:text-white flex-shrink-0 text-xs sm:text-sm"
          >
            <Palette className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
            <span className="hidden sm:inline">Tema</span>
          </TabsTrigger> */}
          <TabsTrigger 
            value="whatsapp" 
            className="data-[state=active]:bg-white/10 data-[state=active]:text-white flex-shrink-0 text-xs sm:text-sm"
          >
            <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
            <span className="hidden sm:inline">WhatsApp</span>
          </TabsTrigger>
          <TabsTrigger 
            value="time" 
            className="data-[state=active]:bg-white/10 data-[state=active]:text-white flex-shrink-0 text-xs sm:text-sm"
          >
            <Clock className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
            <span className="hidden sm:inline">Jam Pelaporan</span>
          </TabsTrigger>
          {/* <TabsTrigger 
            value="app" 
            className="data-[state=active]:bg-white/10 data-[state=active]:text-white flex-shrink-0 text-xs sm:text-sm"
          >
            <SettingsIcon className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
            <span className="hidden sm:inline">Aplikasi</span>
          </TabsTrigger> */}
        </TabsList>

        <TabsContent value="theme" className="mt-6">
          <ThemeSettings />
        </TabsContent>

        <TabsContent value="whatsapp" className="mt-6">
          <WhatsAppSettings />
        </TabsContent>

        <TabsContent value="time" className="mt-6">
          <TimeSettings />
        </TabsContent>

        <TabsContent value="app" className="mt-6">
          <div className="p-8 glass-card backdrop-blur-xl bg-white/10 border-white/20 rounded-lg text-center">
            <SettingsIcon className="w-12 h-12 text-white/50 mx-auto mb-4" />
            <p className="text-white/70">
              Pengaturan aplikasi akan tersedia segera
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
