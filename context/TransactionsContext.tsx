
import React, { createContext, useState, ReactNode } from 'react';

export type PaymentGatewayKey = 'mercadoPago' | 'pagSeguro' | 'infinitePay';
export type TransactionStatus = 'Pendente' | 'Pago' | 'Cancelado';

export interface Transaction {
  id: string;
  userId?: string; // Now optional
  planId: string;
  description: string;
  amount: number;
  gateway: PaymentGatewayKey;
  status: TransactionStatus;
  createdAt: string; 
}

interface TransactionsContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'status' | 'createdAt'>) => Transaction;
  updateTransactionStatus: (transactionId: string, status: TransactionStatus) => void;
  getTransactionById: (transactionId: string) => Transaction | undefined;
}

export const TransactionsContext = createContext<TransactionsContextType | null>(null);

const STORAGE_KEY = 'fortune_play_transactions';

interface TransactionsProviderProps {
  children: ReactNode;
}

export const TransactionsProvider: React.FC<TransactionsProviderProps> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error("Failed to parse transactions from localStorage", error);
      return [];
    }
  });

  const saveToStorage = (items: Transaction[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Failed to save transactions to localStorage", error);
    }
  };
  
  const addTransaction = (data: Omit<Transaction, 'id' | 'status' | 'createdAt'>): Transaction => {
    const newTransaction: Transaction = {
        ...data,
        id: new Date().getTime().toString(36) + Math.random().toString(36).substr(2, 5), // unique enough for a demo
        status: 'Pendente',
        createdAt: new Date().toISOString(),
    };
    const updated = [...transactions, newTransaction];
    setTransactions(updated);
    saveToStorage(updated);
    return newTransaction;
  };

  const updateTransactionStatus = (transactionId: string, status: TransactionStatus) => {
    const updated = transactions.map(t => t.id === transactionId ? { ...t, status } : t);
    setTransactions(updated);
    saveToStorage(updated);
  };

  const getTransactionById = (transactionId: string): Transaction | undefined => {
    return transactions.find(t => t.id === transactionId);
  };


  return (
    <TransactionsContext.Provider value={{ transactions, addTransaction, updateTransactionStatus, getTransactionById }}>
      {children}
    </TransactionsContext.Provider>
  );
};
