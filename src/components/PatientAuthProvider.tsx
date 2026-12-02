"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export interface PatientProfile {
  userId: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}

interface PatientAuthContextValue {
  patient: PatientProfile | null;
  authLoading: boolean;
  googleClientId: string | null;
  googleConfigured: boolean;
  demoMode: boolean;
  signInWithGoogle: (returnTo?: string) => Promise<void>;
  signOutPatient: () => Promise<void>;
  refreshPatient: () => Promise<void>;
}

const PatientAuthContext = createContext<PatientAuthContextValue>({
  patient: null,
  authLoading: true,
  googleClientId: null,
  googleConfigured: false,
  demoMode: false,
  signInWithGoogle: async () => undefined,
  signOutPatient: async () => undefined,
  refreshPatient: async () => undefined,
});

export function usePatientAuth() {
  return useContext(PatientAuthContext);
}

export function PatientAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  const [googleConfigured, setGoogleConfigured] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  const refreshPatient = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setPatient(data.patient || null);
        setGoogleClientId(data.googleClientId || null);
        setGoogleConfigured(Boolean(data.googleConfigured));
        setDemoMode(Boolean(data.demoMode));
      }
    } catch {
      // ignore
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPatient();
  }, [refreshPatient]);

  const signInWithGoogle = useCallback(
    async (returnTo?: string) => {
      const target = returnTo || pathname || "/";
      if (googleConfigured) {
        window.location.href = `/api/auth/google/start?returnTo=${encodeURIComponent(target)}`;
        return;
      }
      if (demoMode) {
        const res = await fetch("/api/auth/google/demo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });
        if (res.ok) {
          const data = await res.json();
          setPatient(data.patient || null);
          router.refresh();
        }
      }
    },
    [demoMode, googleConfigured, pathname, router]
  );

  const signOutPatient = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setPatient(null);
    router.refresh();
  }, [router]);

  return (
    <PatientAuthContext.Provider
      value={{
        patient,
        authLoading,
        googleClientId,
        googleConfigured,
        demoMode,
        signInWithGoogle,
        signOutPatient,
        refreshPatient,
      }}
    >
      {children}
    </PatientAuthContext.Provider>
  );
}
