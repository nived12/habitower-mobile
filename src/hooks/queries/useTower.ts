import { useQuery } from '@tanstack/react-query';
import {
  getTowerData,
  getTowerDataForGroup,
  getGroups,
} from '@/services/api/tower';
import { useAuthStore } from '@/stores/authStore';

export function useGroups() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['groups'],
    queryFn: getGroups,
    enabled: isAuthenticated === true,
    staleTime: 5 * 60 * 1000,
  });
}

export function useTower(selectedGroupId: number | null) {
  const { isAuthenticated, user } = useAuthStore();

  return useQuery({
    queryKey: ['tower', selectedGroupId],
    queryFn: () =>
      selectedGroupId != null
        ? getTowerDataForGroup(selectedGroupId, user!.id)
        : getTowerData(user!.id),
    enabled:
      isAuthenticated === true &&
      user != null &&
      (selectedGroupId === null || selectedGroupId > 0),
    staleTime: 5 * 60 * 1000,
  });
}
