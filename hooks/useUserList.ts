
import { useContext } from 'react';
import { UserListContext } from '../context/UserListContext';

export const useUserList = () => {
  const context = useContext(UserListContext);
  if (!context) {
    throw new Error('useUserList must be used within a UserListProvider');
  }
  return context;
};
