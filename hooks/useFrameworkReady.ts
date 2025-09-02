import { useEffect } from 'react';

export function useFrameworkReady() {
  useEffect(() => {
    // Mobile-only hook - no web framework initialization needed
  }, []);
}