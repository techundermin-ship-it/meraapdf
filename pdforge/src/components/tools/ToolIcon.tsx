'use client';

import {
  GitMerge,
  Scissors,
  Database,
  RotateCcw,
  Droplet,
  Hash,
  Lock,
  Unlock,
  LayoutGrid,
  ImagePlus,
  FileText,
  Edit3,
  Highlighter,
  Trash2,
  Archive,
  FileType,
  Table,
  Presentation,
  MonitorPlay,
  ScanLine,
  type LucideIcon,
} from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  GitMerge,
  Scissors,
  Database,
  RotateCcw,
  Droplet,
  Hash,
  Lock,
  Unlock,
  LayoutGrid,
  ImagePlus,
  FileText,
  Edit3,
  Highlighter,
  Trash2,
  Archive,
  FileType,
  Table,
  Presentation,
  MonitorPlay,
  ScanLine,
};

interface ToolIconProps {
  name: string;
  size?: number;
  className?: string;
}

export function ToolIcon({ name, size = 24, className }: ToolIconProps) {
  const Icon = iconMap[name];
  if (!Icon) return null;
  return <Icon size={size} className={className} />;
}
