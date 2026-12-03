import { createContext } from "react";

// Placeholder until the authentication context's fields are defined.
type AuthContextData = Record<string, never>;

export const authContext = createContext<AuthContextData | null>(null);
