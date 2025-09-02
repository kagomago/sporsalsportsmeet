import { User } from './User';

export interface Post {
  id: string;
  user: User;
  caption: string;
  image: string | null;
  location: string;
  timestamp: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  tags?: string[];
}