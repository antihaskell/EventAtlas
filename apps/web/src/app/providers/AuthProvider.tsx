import type { PropsWithChildren } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { api } from "@/shared/api";
import {
  authContext,
  login as requestLogin,
  type CurrentUser,
  type LoginInput,
} from "@/entities/session";

const sessionKey = ["session"] as const;

async function getCurrentUser(signal?: AbortSignal) {
  try {
    const { data } = await api.get<CurrentUser>("/me", { signal });
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const client = useQueryClient();
  const session = useQuery({
    queryKey: sessionKey,
    queryFn: ({ signal }) => getCurrentUser(signal),
    retry: false,
  });

  async function resetAccountCache() {
    await client.cancelQueries({ queryKey: sessionKey });
    client.removeQueries({ predicate: (query) => query.queryKey[0] !== "session" });
  }

  async function login(input: LoginInput) {
    await requestLogin(input);
    await resetAccountCache();
    const user = await client.fetchQuery({
      queryKey: sessionKey,
      queryFn: ({ signal }) => getCurrentUser(signal),
    });
    if (!user) throw new Error("Не удалось подтвердить сессию");
    return user;
  }

  async function logout() {
    await api.post("/auth/logout");
    await resetAccountCache();
    client.setQueryData(sessionKey, null);
  }

  return (
    <authContext.Provider value={{
      user: session.data ?? null,
      isLoading: session.isPending,
      error: session.isError ? "Не удалось проверить сессию" : null,
      login,
      logout,
    }}>
      {children}
    </authContext.Provider>
  );
}
