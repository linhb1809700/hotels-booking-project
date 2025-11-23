import { useAuth } from './useAuth';

export type UserRole = 'user' | 'enterprise' | 'admin';

export const useRole = () => {
  const { userData } = useAuth();
  return userData?.role || null;
};

export const useIsAdmin = () => {
  const role = useRole();
  return role === 'admin';
};

export const useIsEnterprise = () => {
  const role = useRole();
  return role === 'enterprise';
};

export const useIsUser = () => {
  const role = useRole();
  return role === 'user';
};

