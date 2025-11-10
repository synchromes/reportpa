'use client';

import { Toaster } from 'react-hot-toast';
import { useTheme } from '@/contexts/ThemeContext';

export function ToastProvider() {
  const { theme } = useTheme();

  // Theme-aware toast styling
  const isLightTheme = theme === 'light' || theme === 'minimalist';

  return (
    <Toaster
      position="top-right"
      reverseOrder={false}
      gutter={8}
      toastOptions={{
        duration: 3000,
        style: {
          background: isLightTheme
            ? 'rgba(255, 255, 255, 0.98)'
            : 'rgba(17, 24, 39, 0.95)',
          color: isLightTheme ? '#1e293b' : '#fff',
          border: isLightTheme
            ? '2px solid rgba(0, 0, 0, 0.1)'
            : '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          padding: '16px',
          borderRadius: '8px',
          boxShadow: isLightTheme
            ? '0 10px 40px rgba(0, 0, 0, 0.15)'
            : '0 10px 40px rgba(0, 0, 0, 0.5)',
        },
        success: {
          duration: 3000,
          iconTheme: {
            primary: '#10B981',
            secondary: isLightTheme ? '#fff' : '#fff',
          },
        },
        error: {
          duration: 4000,
          iconTheme: {
            primary: '#EF4444',
            secondary: isLightTheme ? '#fff' : '#fff',
          },
        },
        loading: {
          iconTheme: {
            primary: '#3B82F6',
            secondary: isLightTheme ? '#fff' : '#fff',
          },
        },
      }}
    />
  );
}
