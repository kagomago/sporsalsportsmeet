import { User } from './User';

export interface Event {
  id: string;
  title: string;
  description?: string;
  category: string;
  date: string;
  location: {
    latitude: number;
    longitude: number;
  };
  locationName: string;
  creator: User;
  participants: User[];
  maxParticipants: number;
  createdAt: string;
}