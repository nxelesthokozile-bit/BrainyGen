export interface Textbook {
  id: string;
  title: string;
  author: string;
  subject: string;
  coverUrl: string;
  description: string;
}

export interface Subject {
  id: string;
  name: string;
  bookCount: number;
}

export enum GenerationMode {
  TEXT_TO_IMAGE = 'Text to Image',
  AUDIO_TO_IMAGE = 'Audio to Image',
  IMAGE_TO_AUDIO = 'Image to Audio',
  TEXT_TO_VIDEO = 'Text to Video',
  IMAGE_TO_TEXT = 'Image to Text',
}

export interface GenerationResult {
  type: 'image' | 'video' | 'audio' | 'text';
  content: string; // URL or text content
  metadata?: string;
}

export interface AIGenError {
  message: string;
}

// User Profile System Types
export interface UserPreferences {
  theme: 'light' | 'dark'; // We will just mock this for now as app is light mode
  emailNotifications: boolean;
  autoSave: boolean;
}

export interface SavedContent extends GenerationResult {
  id: string;
  title: string;
  createdAt: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  joinedDate: string;
  preferences: UserPreferences;
}
