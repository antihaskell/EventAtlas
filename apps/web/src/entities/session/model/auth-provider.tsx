import { useEffect, useState, type PropsWithChildren } from "react";
import { isAxiosError } from "axios";
import { api } from "@/shared/api";
import { login as requestLogin, type LoginInput } from "../api/login";
import { authContext, type CurrentUser } from "./auth-context";

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function restore() {
      try {
        const { data } = await api.get<CurrentUser>("/me", {
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setUser(data);
      } catch (err) {
        if (
          !controller.signal.aborted &&
          !(isAxiosError(err) && err.response?.status === 401)
        ) {
          setError("Не удалось проверить сессию");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void restore();
    return () => controller.abort();
  }, []);

  async function login(input: LoginInput) {
    await requestLogin(input);
    const { data } = await api.get<CurrentUser>("/me");
    setUser(data);
    setError(null);
  }

  async function logout() {
    await api.post("/auth/logout");
    setUser(null);
    setError(null);
  }

  return (
    <authContext.Provider value={{ user, isLoading, error, login, logout }}>
      {children}
    </authContext.Provider>
  );
}
