import React from 'react';
import { Textbook, Subject } from './types';
import { BookOpen, Camera, FileAudio, Film, Image as ImageIcon, Mic, Type } from 'lucide-react';

export const APP_NAME = "BrainyGen";
export const THEME_COLOR_PRIMARY = "purple-600";
export const THEME_COLOR_SECONDARY = "pink-500";

export const MOCK_TEXTBOOKS: Textbook[] = [
  {
    id: '1',
    title: 'Advanced Calculus',
    author: 'Sarah Mitchell',
    subject: 'Mathematics',
    coverUrl: 'https://picsum.photos/200/300?random=1',
    description: 'A comprehensive guide to differential and integral calculus.'
  },
  {
    id: '2',
    title: 'World History: The Modern Era',
    author: 'James R. Smith',
    subject: 'History',
    coverUrl: 'https://picsum.photos/200/300?random=2',
    description: 'Covering global events from the 18th century to present day.'
  },
  {
    id: '3',
    title: 'Introduction to Quantum Physics',
    author: 'Dr. Alice Wong',
    subject: 'Physics',
    coverUrl: 'https://picsum.photos/200/300?random=3',
    description: 'Understanding the fundamental principles of quantum mechanics.'
  },
  {
    id: '4',
    title: 'Organic Chemistry II',
    author: 'Robert Lewis',
    subject: 'Chemistry',
    coverUrl: 'https://picsum.photos/200/300?random=4',
    description: 'Deep dive into organic reactions and mechanisms.'
  },
  {
    id: '5',
    title: 'Macroeconomics Principles',
    author: 'Elena Gomez',
    subject: 'Economics',
    coverUrl: 'https://picsum.photos/200/300?random=5',
    description: 'Analysis of economy-wide phenomena.'
  }
];

export const MOCK_SUBJECTS: Subject[] = [
  { id: 'math', name: 'Mathematics', bookCount: 12 },
  { id: 'hist', name: 'History', bookCount: 8 },
  { id: 'phys', name: 'Physics', bookCount: 5 },
  { id: 'chem', name: 'Chemistry', bookCount: 7 },
  { id: 'econ', name: 'Economics', bookCount: 4 },
  { id: 'lit', name: 'Literature', bookCount: 15 },
];

export const MODE_ICONS: Record<string, React.ReactNode> = {
  'Text to Image': <ImageIcon className="w-4 h-4" />,
  'Audio to Image': <div className="flex items-center"><Mic className="w-3 h-3 mr-1" /><ImageIcon className="w-3 h-3" /></div>,
  'Image to Audio': <div className="flex items-center"><ImageIcon className="w-3 h-3 mr-1" /><FileAudio className="w-3 h-3" /></div>,
  'Text to Video': <Film className="w-4 h-4" />,
  'Image to Text': <Type className="w-4 h-4" />,
};