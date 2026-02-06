
export type AppSection = 'dashboard' | 'assistant' | 'subjects' | 'homework' | 'notes' | 'diary' | 'chat' | 'doubtbox';

export interface User {
  phone: string;
  name: string;
  isLoggedIn: boolean;
  avatarUrl?: string;
  password?: string;
  isDeveloper?: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  type?: 'text' | 'image' | 'file';
  imageUrl?: string;
  isLoading?: boolean;
}

export interface ChatMessage {
  id: string;
  senderPhone: string;
  senderAvatarUrl?: string;
  receiverPhone: string;
  content: string;
  timestamp: number;
  imageUrl?: string;
}

export interface Contact {
  phone: string;
  name: string;
  avatarColor: string;
  avatarUrl?: string;
}

export interface Subject {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  systemPrompt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  subjectId?: string;
  updatedAt: number;
  isSource?: boolean;
}

export interface DiaryEntry {
  id: string;
  content: string;
  mood?: string;
  date: number;
}
