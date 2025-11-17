// Simple authentication context for demo purposes
// In production, use proper authentication service
export interface User {
  id: string
  username: string
  role: "admin"
}

export const mockUser: User = {
  id: "1",
  username: "admin",
  role: "admin",
}

export function validateCredentials(username: string, password: string): boolean {
  // Demo credentials - in production, validate against secure backend
  return username === "admin" && password === "lionwings2024"
}
