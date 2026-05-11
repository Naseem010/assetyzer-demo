"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { findUserById, getSession, setSession } from "./storage";
import { seedIfNeeded } from "./seed";
import { User } from "./types";

type AuthCtx = {
  user: User | null;
  loading: boolean;
  refresh: () => void;
  loginAs: (userId: string) => void;
  logout: () => void;
};

const Ctx = createContext<AuthCtx>({
  user: null,
  loading: true,
  refresh: () => {},
  loginAs: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    const session = getSession();
    if (session?.userId) {
      const u = findUserById(session.userId);
      setUser(u ?? null);
    } else {
      setUser(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    seedIfNeeded();
    refresh();
  }, [refresh]);

  const loginAs = useCallback(
    (userId: string) => {
      setSession({ userId });
      refresh();
    },
    [refresh]
  );

  const logout = useCallback(() => {
    setSession(null);
    setUser(null);
  }, []);

  return (
    <Ctx.Provider value={{ user, loading, refresh, loginAs, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
