import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/apiClient';

const EMPTY_SITE_DATA = {
  config: {
    companyName: 'HariKrushn DigiVerse LLP',
    tagline: '',
    footerDescription: '',
    phoneDisplay: '',
    phoneTel: '',
    waNumber: '',
    logoHeader: '',
    logoFooter: '',
  },
  hero: {
    tagline: '',
    headlineLine1: '',
    headlineLine2Prefix: '',
    headlineHighlight: '',
    headlineLine3Prefix: '',
    rotationalLines: [],
    description: '',
  },
  stats: [],
  logos: [],
  services: [],
  testimonials: [],
  reels: [],
  blogs: [],
  faqs: [],
  about: [],
  contact: {
    teamPhoto: '',
    address: '',
    phone: '',
    email: '',
    workingHours: '',
    mapLink: '',
    mapLabel: '',
    socials: [],
  },
  caseStudies: [],
};

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [siteData, setSiteData] = useState(EMPTY_SITE_DATA);
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);

  const refreshSiteData = useCallback(async () => {
    try {
      const data = await api.get('/public/bootstrap');
      if (data && data.config) {
        setSiteData((prev) => ({ ...prev, ...data }));
        setBackendOnline(true);
      } else {
        setBackendOnline(false);
      }
    } catch {
      setBackendOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  const updateSection = (key, value) => {
    setSiteData((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <SiteContext.Provider value={{ siteData, loading, backendOnline, refreshSiteData, updateSection }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within SiteProvider');
  return ctx;
}
