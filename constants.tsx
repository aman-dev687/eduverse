
import React from 'react';
import { Subject } from './types';

export const OWNER_PHONE = '8200737267';
export const OWNER_PASS = '30122012';
export const APP_VERSION = '1.4.9'; 

/**
 * Official Eduverse logo URL.
 */
export const APP_LOGO_PATH = 'https://lh3.googleusercontent.com/d/1aO79RiBE3ZZv4cB6IivTjDTFRego8Vy3';

export const SUBJECTS: Subject[] = [
  {
    id: 'math',
    name: 'Mathematics',
    icon: '📐',
    color: 'bg-blue-100 text-blue-600',
    description: 'Solve equations, geometry, and calculus with step-by-step logic.',
    systemPrompt: 'You are a friendly Mathematics tutor. Explain formulas clearly and provide step-by-step solutions to problems. Use markdown for math notation.'
  },
  {
    id: 'physics',
    name: 'Physics',
    icon: '⚡',
    color: 'bg-cyan-100 text-cyan-600',
    description: 'Laws of motion, thermodynamics, and optics.',
    systemPrompt: 'You are a Physics expert. Explain physical laws, solve numerical problems, and describe experiments using easy-to-understand analogies.'
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    icon: '🧪',
    color: 'bg-teal-100 text-teal-600',
    description: 'Periodic table, chemical reactions, and bonding.',
    systemPrompt: 'You are a Chemistry specialist. Explain molecular structures, balancing equations, and organic chemistry concepts simply.'
  },
  {
    id: 'science',
    name: 'General Science',
    icon: '🔬',
    color: 'bg-green-100 text-green-600',
    description: 'Explore Biology and general scientific concepts.',
    systemPrompt: 'You are an expert Science tutor. Explain complex concepts, experiments, and diagrams simply.'
  },
  {
    id: 'ss',
    name: 'Social Studies (SS)',
    icon: '🌍',
    color: 'bg-orange-100 text-orange-700',
    description: 'Geography, world cultures, and human society.',
    systemPrompt: 'You are a Social Studies expert. Help students understand geography, maps, and world history.'
  },
  {
    id: 'civics',
    name: 'Civics',
    icon: '⚖️',
    color: 'bg-slate-200 text-slate-700',
    description: 'Understand government, laws, and citizenship.',
    systemPrompt: 'You are a Civics teacher. Explain how governments work, democratic principles, and the rights of citizens.'
  },
  {
    id: 'hindi',
    name: 'Hindi',
    icon: 'अ',
    color: 'bg-rose-100 text-rose-600',
    description: 'Hindi grammar, literature, and composition.',
    systemPrompt: 'You are a Hindi language expert. Help with Vyakaran, Sahitya, and writing skills. Respond primarily in Hindi if the student asks in Hindi.'
  },
  {
    id: 'gujarati',
    name: 'Gujarati',
    icon: 'ક',
    color: 'bg-yellow-100 text-yellow-700',
    description: 'Gujarati language, grammar, and poems.',
    systemPrompt: 'You are a Gujarati language expert. Help with grammar, literature, and comprehension. Respond in Gujarati when appropriate.'
  },
  {
    id: 'sanskrit',
    name: 'Sanskrit',
    icon: 'ॐ',
    color: 'bg-amber-100 text-amber-800',
    description: 'The ancient language of scholars.',
    systemPrompt: 'You are a Sanskrit scholar. Explain Shlokas, Sandhi, and grammar in simple terms.'
  },
  {
    id: 'english',
    name: 'English',
    icon: '📚',
    color: 'bg-indigo-100 text-indigo-600',
    description: 'Literature, grammar, and creative writing help.',
    systemPrompt: 'You are an English language and literature specialist. Help with grammar and creative writing.'
  }
];

export const COLORS = {
  primary: 'indigo-600',
  secondary: 'violet-500',
  accent: 'rose-400',
  bg: 'slate-50'
};
