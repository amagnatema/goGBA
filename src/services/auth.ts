export type AuthUser = {
  id: string;
  email: string;
  avatar?: string;
};

export async function getCurrentUser(): Promise<AuthUser | null> {
  return null;
}
