import { useAuth } from "./useAuth";

export function useAdmin() {
  const { user, isLoading, isAuthenticated } = useAuth();
  
  const isAdmin = user?.role === 'admin';
  
  return {
    user,
    isLoading,
    isAuthenticated,
    isAdmin,
  };
}