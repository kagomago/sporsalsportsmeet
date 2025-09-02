export interface Activity {
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
  location: string;
  date: string;
  participants: number;
  duration: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}