import { useState, useEffect } from 'react';

export function useRouter(defaultRoute = 'dashboard') {
  const getHashRoute = () => {
    const hash = window.location.hash.replace('#/', '');
    return hash || defaultRoute;
  };

  const [currentRoute, setCurrentRoute] = useState(getHashRoute);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentRoute(getHashRoute());
    };

    window.addEventListener('hashchange', handleHashChange);
    // If there's no hash on load, redirect to default
    if (!window.location.hash) {
      window.location.hash = `#/${defaultRoute}`;
    }

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [defaultRoute]);

  const navigate = (route) => {
    window.location.hash = `#/${route}`;
  };

  return { currentRoute, navigate };
}
