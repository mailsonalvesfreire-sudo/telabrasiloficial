
import { useContext } from 'react';
import { IptvUserContext } from '../context/IptvUserContext';

export const useIptvUser = () => {
  const context = useContext(IptvUserContext);
  if (!context) {
    throw new Error('useIptvUser must be used within an IptvUserProvider');
  }
  return context;
};
