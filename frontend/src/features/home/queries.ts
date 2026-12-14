import { useQuery } from '@tanstack/react-query';
import { fetchCurrentUserRequest } from '@/features/auth/api';
import { useSessionStore } from '@/features/auth/session.store';

/** Query keys for Home. */
export const homeKeys = {
  all: ['home'] as const,
  profile: (dayKey: string) => [...homeKeys.all, 'profile', dayKey] as const,
};

/**
 * The signed-in profile from GET /api/me, refreshed so the balance follows
 * the day. The profile loaded at sign-in shows until the first response.
 */
export function useProfileQuery(dayKey: string) {
  const sessionUser = useSessionStore((state) => state.user);
  const query = useQuery({
    queryKey: homeKeys.profile(dayKey),
    queryFn: fetchCurrentUserRequest,
    placeholderData: sessionUser ?? undefined,
    staleTime: 60_000,
  });
  return query;
}
