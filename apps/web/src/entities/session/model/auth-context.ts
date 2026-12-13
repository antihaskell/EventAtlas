import { createContext, useContext } from "react";
import type { LoginInput } from "../api/login";

export type CurrentUser = {
  id: string;
  email: string;
  participant: { id: string; display_name: string } | null;
  organizer: {
    id: string;
    public_name: string;
    verification_state:
      "pending" | "verified" | "recheck_required" | "rejected";
    can_edit_drafts: boolean;
    can_publish: boolean;
  } | null;
};

type AuthContextValue = {
  user: CurrentUser | null;
  isLoading: boolean;
  error: string | null;
  login: (input: LoginInput) => Promise<CurrentUser>;
  logout: () => Promise<void>;
};

export const authContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const value = useContext(authContext);
  if (!value) throw new Error("useAuth requires AuthProvider");
  return value;
}
