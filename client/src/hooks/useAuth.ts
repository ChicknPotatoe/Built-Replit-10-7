import { useQuery } from "@tanstack/react-query";
import { useAuth0 } from "@auth0/auth0-react";
import { User } from "@shared/schema";

export function useAuth() {
  const { isAuthenticated: auth0IsAuthenticated, isLoading: auth0IsLoading } = useAuth0();
  
  const { data: user, isLoading: userIsLoading } = useQuery<User | undefined>({
    queryKey: ["/api/auth/user"],
    enabled: auth0IsAuthenticated,
    retry: false,
  });

  return {
    user: user ?? null,
    isLoading: auth0IsLoading || (auth0IsAuthenticated && userIsLoading),
    isAuthenticated: auth0IsAuthenticated && !!user,
  };
}