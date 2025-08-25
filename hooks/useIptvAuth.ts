
import { useContext } from 'react';
import { IptvAuthContext } from '../context/IptvAuthContext';

export const useIptvAuth = () => {
  const context = useContext(IptvAuthContext);
  if (!context) {
    throw new Error('useIptvAuth must be used within an IptvAuthProvider');
  }
  return context;
};
