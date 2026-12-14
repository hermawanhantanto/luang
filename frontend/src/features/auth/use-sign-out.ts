import { queryClient } from '@/lib/query-client';
import { useSessionStore } from './session.store';
import { clearTokens } from './token-storage';

/** Returns a handler that clears tokens and cached queries, then sends the user back to Welcome. */
export function useSignOut() {
  const setUnauthenticated = useSessionStore((state) => state.setUnauthenticated);

  const signOut = async () => {
    await clearTokens();
    queryClient.clear();
    setUnauthenticated();
  };

  return signOut;
}
