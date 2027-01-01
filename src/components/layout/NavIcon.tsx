import React from 'react';
import {
  BarChart3, Bell, BookOpen, Calculator, CalendarDays, CheckSquare, ClipboardList,
  Flame, FolderOpen, GraduationCap, HelpCircle, Home, Layers, NotebookPen,
  Settings, Sparkles, Timer, Trophy, User, Users,
} from 'lucide-react';

const MAP: Record<string, React.FC<{ className?: string }>> = {
  Home, CheckSquare, CalendarDays, BookOpen, ClipboardList, Timer, NotebookPen,
  FolderOpen, Users, GraduationCap, Layers, HelpCircle, Calculator, Flame,
  BarChart3, Trophy, Sparkles, Bell, User, Settings,
};

export const NavIcon: React.FC<{ name: string; className?: string }> = ({ name, className = 'h-4 w-4' }) => {
  const Icon = MAP[name] || Home;
  return <Icon className={className} />;
};
