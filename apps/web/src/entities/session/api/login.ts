import { api } from "@/shared/api";

export type LoginInput = {
  email: string;
  password: string;
};

type AuthResponse = {
  account_id: string;
  expires_at: string;
};

export async function login({
  email,
  password,
}: LoginInput): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login", {
    email,
    password,
    client: "web",
  });
  return data;
}
