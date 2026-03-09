import { createContext, useContext, useState, useCallback } from 'react';

const CompanyContext = createContext(null);

export function CompanyProvider({ children }) {
  const [currentCompany, setCurrentCompany] = useState(null);

  const selectCompany = useCallback((company) => {
    setCurrentCompany(company);
    if (company?.id) {
      localStorage.setItem('selectedCompanyId', company.id);
    }
  }, []);

  return (
    <CompanyContext.Provider value={{ currentCompany, selectCompany }}>
      {children}
    </CompanyContext.Provider>
  );
}

export function useCompany() {
  const ctx = useContext(CompanyContext);
  if (!ctx) throw new Error('useCompany must be used within CompanyProvider');
  return ctx;
}
