import React, { createContext, useContext, useState, useEffect } from 'react';
import apiService from '@/services/api';
import { useToast } from '@/components/ui/use-toast';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [companies, setCompanies] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [companiesData, clientsData] = await Promise.all([
        apiService.getCompanies(),
        apiService.getClients()
      ]);
      
      setCompanies(companiesData);
      setClients(clientsData);
    } catch (err) {
      console.error('Failed to load data:', err);
      setError(err.message);
      toast({
        title: "Data Load Error",
        description: "Failed to load companies and clients data. Please check your connection.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Company management
  const addCompany = async (companyData) => {
    try {
      const newCompany = await apiService.createCompany(companyData);
      setCompanies(prev => [...prev, newCompany]);
      toast({
        title: "Company Added",
        description: "Company has been added successfully."
      });
      return newCompany;
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive"
      });
      throw err;
    }
  };

  const updateCompany = async (id, companyData) => {
    try {
      await apiService.updateCompany(id, companyData);
      setCompanies(prev => prev.map(company => 
        company.id === id ? { ...company, ...companyData } : company
      ));
      toast({
        title: "Company Updated",
        description: "Company has been updated successfully."
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive"
      });
      throw err;
    }
  };

  const deleteCompany = async (id) => {
    try {
      await apiService.deleteCompany(id);
      setCompanies(prev => prev.filter(company => company.id !== id));
      toast({
        title: "Company Deleted",
        description: "Company has been deleted successfully."
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive"
      });
      throw err;
    }
  };

  // Client management
  const addClient = async (clientData) => {
    try {
      const newClient = await apiService.createClient(clientData);
      setClients(prev => [...prev, newClient]);
      toast({
        title: "Client Added",
        description: "Client has been added successfully."
      });
      return newClient;
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive"
      });
      throw err;
    }
  };

  const updateClient = async (id, clientData) => {
    try {
      await apiService.updateClient(id, clientData);
      setClients(prev => prev.map(client => 
        client.id === id ? { ...client, ...clientData } : client
      ));
      toast({
        title: "Client Updated",
        description: "Client has been updated successfully."
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive"
      });
      throw err;
    }
  };

  const deleteClient = async (id) => {
    try {
      await apiService.deleteClient(id);
      setClients(prev => prev.filter(client => client.id !== id));
      toast({
        title: "Client Deleted",
        description: "Client has been deleted successfully."
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive"
      });
      throw err;
    }
  };

  const value = {
    companies,
    clients,
    loading,
    error,
    loadData,
    addCompany,
    updateCompany,
    deleteCompany,
    addClient,
    updateClient,
    deleteClient,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}; 