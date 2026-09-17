import React, { createContext, useContext, useState, useEffect } from 'react';
import { PlatformSettings } from '../types';
import { api } from '../lib/api';

interface SettingsContextType {
  settings: PlatformSettings;
  isLoading: boolean;
  refreshSettings: () => Promise<void>;
  updateSettings: (newSettings: Partial<PlatformSettings>) => Promise<PlatformSettings>;
}

const defaultSettings: PlatformSettings = {
  platformName: 'IN Workers Global',
  logoUrl: '',
  faviconUrl: '',
  mainTagline: 'Global Digital Work & Micro-Opportunity Platform',
  secondaryTagline: 'Connecting skilled talent worldwide with verified enterprise micro-tasks and instant payouts.',
  description: 'IN Workers Global connects people worldwide with legitimate digital micro-tasks, AI data annotation, research, and verifiable digital opportunities.',
  footerText: 'IN Workers Global. All rights reserved.',
  supportEmail: 'support@inworkersglobal.com',
  contactPhone: '+1 (800) 555-TASK',
  contactInformation: 'San Francisco, CA, United States',
  platformFeePercent: 10,
  minWithdrawalAmount: 10,
  maxWithdrawalAmount: 1000,
  maintenanceMode: false,
  autoApproveEmployerTasks: false
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<PlatformSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const applyMetaAndBranding = (data: PlatformSettings) => {
    if (data.platformName) {
      document.title = `${data.platformName}${data.mainTagline ? ` | ${data.mainTagline}` : ''}`;
    }
    
    // Update Meta Description
    if (data.description) {
      let metaDesc = document.querySelector("meta[name='description']") as HTMLMetaElement;
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = data.description;
    }

    // Update OpenGraph Tags
    const ogTitle = document.querySelector("meta[property='og:title']") as HTMLMetaElement;
    if (ogTitle && data.platformName) ogTitle.content = data.platformName;
    const ogDesc = document.querySelector("meta[property='og:description']") as HTMLMetaElement;
    if (ogDesc && (data.description || data.mainTagline)) ogDesc.content = data.description || data.mainTagline;
    const ogImg = document.querySelector("meta[property='og:image']") as HTMLMetaElement;
    if (ogImg && data.logoUrl) ogImg.content = data.logoUrl;

    // Update Twitter Tags
    const twTitle = document.querySelector("meta[name='twitter:title']") as HTMLMetaElement;
    if (twTitle && data.platformName) twTitle.content = data.platformName;
    const twDesc = document.querySelector("meta[name='twitter:description']") as HTMLMetaElement;
    if (twDesc && (data.description || data.mainTagline)) twDesc.content = data.description || data.mainTagline;
    const twImg = document.querySelector("meta[name='twitter:image']") as HTMLMetaElement;
    if (twImg && data.logoUrl) twImg.content = data.logoUrl;

    // Update Favicon
    if (data.faviconUrl) {
      let favicon = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
      if (!favicon) {
        favicon = document.createElement('link');
        favicon.rel = 'shortcut icon';
        document.head.appendChild(favicon);
      }
      favicon.href = data.faviconUrl;
    }
  };

  const refreshSettings = async () => {
    try {
      const data = await api.getPublicSettings();
      if (data && data.platformName) {
        setSettings(data);
        applyMetaAndBranding(data);
      }
    } catch (e) {
      console.warn('Could not fetch public platform settings:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  const updateSettings = async (newSettings: Partial<PlatformSettings>) => {
    const updated = await api.updateAdminSettings(newSettings);
    setSettings(updated);
    applyMetaAndBranding(updated);
    return updated;
  };

  return (
    <SettingsContext.Provider value={{ settings, isLoading, refreshSettings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
