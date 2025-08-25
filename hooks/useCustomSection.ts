
import { useContext } from 'react';
import { CustomSectionContext } from '../context/CustomSectionContext';

export const useCustomSection = () => {
  const context = useContext(CustomSectionContext);
  if (!context) {
    throw new Error('useCustomSection must be used within a CustomSectionProvider');
  }
  return context;
};
