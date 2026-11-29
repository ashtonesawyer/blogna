import { useContext } from 'react';
import AuthContext from './AuthContext';

// access shared authentication info
const useAuth = function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }

  return context;
};

export default useAuth;
