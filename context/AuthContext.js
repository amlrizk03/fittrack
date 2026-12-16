import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
const Context = createContext(null);
export function AuthProvider({
  children
}) {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(!!auth),
    [registering, setRegistering] = useState(false);
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, current => {
      setUser(current);
      setLoading(false);
    });
  }, []);
  return <Context.Provider value={{
    user,
    loading,
    registering,
    setRegistering
  }}>{children}</Context.Provider>;
}
export const useAuth = () => useContext(Context);
