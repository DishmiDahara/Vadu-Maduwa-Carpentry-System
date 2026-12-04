import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

// Single consistent default workshop profile (used only on public pages when backend is unreachable)
export const DEFAULT_WORKSHOP_SETTINGS = {
  workshopName: 'වඩු මඩුව (Wadu Maduwa Carpentry Workshop)',
  tagline: 'Master Carpentry & Architectural Woodwork Since 1996',
  phone: '077 376 9849',
  officePhone: '034 228 5162',
  whatsapp: '94773769849',
  email: 'info@wadumaduwa.lk',
  address: 'Rendapala, Dodangoda, Kalutara, Sri Lanka',
  mapsUrl: 'https://maps.app.goo.gl/yzoz7pPtRuo15tSK6',
  openingHours: 'Mon - Sat : 8:00 AM - 6:00 PM',
  sundayNote: 'Sunday : Closed',
  leadCarpenter: 'Dhara Gajanayaka (Master Carpenter)'
};

const WorkshopSettingsContext = createContext({
  settings: DEFAULT_WORKSHOP_SETTINGS,
  refreshPublicSettings: () => {},
});

export function WorkshopSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_WORKSHOP_SETTINGS);

  const refreshPublicSettings = useCallback(async () => {
    try {
      const data = await api.getPublicSettings();
      if (data && typeof data === 'object') {
        setSettings(prev => ({ ...prev, ...data }));
      }
    } catch {
      // Public pages gracefully retain the single consistent default profile when offline
    }
  }, []);

  useEffect(() => {
    refreshPublicSettings();
  }, [refreshPublicSettings]);

  return (
    <WorkshopSettingsContext.Provider value={{ settings, refreshPublicSettings }}>
      {children}
    </WorkshopSettingsContext.Provider>
  );
}

export function useWorkshopSettings() {
  return useContext(WorkshopSettingsContext);
}
