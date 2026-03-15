import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface AuthUser {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: AuthUser | null;
  session: any | null;
  loading: boolean;
  isAdmin: boolean;
}

export type AppRole = "admin" | "user";

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    isAdmin: false,
  });

  useEffect(() => {
    // Get current session
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        const user: AuthUser = {
          id: session.user.id,
          email: session.user.email ?? "",
          name:
            session.user.user_metadata?.name ??
            session.user.email?.split("@")[0] ??
            "",
        };

        setAuthState({
          user,
          session,
          loading: false,
          isAdmin: session.user.email?.includes("admin") ?? false,
        });
      } else {
        setAuthState({
          user: null,
          session: null,
          loading: false,
          isAdmin: false,
        });
      }
    };

    getSession();

    // Listen for login/logout
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          const user: AuthUser = {
            id: session.user.id,
            email: session.user.email ?? "",
            name:
              session.user.user_metadata?.name ??
              session.user.email?.split("@")[0] ??
              "",
          };

          setAuthState({
            user,
            session,
            loading: false,
            isAdmin: session.user.email?.includes("admin") ?? false,
          });
        } else {
          setAuthState({
            user: null,
            session: null,
            loading: false,
            isAdmin: false,
          });
        }
      });

    return () => subscription.unsubscribe();
  }, []);

  // LOGIN
  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return { error };
  };

  // SIGNUP
  const signUp = async (email: string, password: string, name?: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name ?? email.split("@")[0],
        },
      },
    });

    return { error };
  };

  // LOGOUT
  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/auth";
  };

  return { ...authState, signIn, signUp, signOut };
}