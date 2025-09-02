export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  followers: number;
  following: number;
  location?: string;
  sports?: string[];
}