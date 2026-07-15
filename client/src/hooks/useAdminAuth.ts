import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'super_admin';
}

export function useAdminAuth() {
  const {
    data: admin,
    isLoading,
    isFetching,
    error,
    refetch
  } = useQuery<AdminUser | null>({
    queryKey: ["/api/admin/me"],
    queryFn: async () => {
      try {
        const response = await apiRequest("GET", "/api/admin/me");
        return await response.json();
      } catch (error: any) {
        if (error.message?.includes("401")) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  return {
    admin,
    isLoading,
    isFetching,
    isAuthenticated: !!admin,
    isSuperAdmin: admin?.role === 'super_admin',
    error,
    refetch
  };
}