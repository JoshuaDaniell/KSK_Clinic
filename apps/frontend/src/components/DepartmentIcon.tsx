import {
  Activity,
  Apple,
  Baby,
  Bone,
  Brain,
  Droplets,
  Dumbbell,
  Ear,
  Eye,
  HeartPulse,
  Smile,
  Sparkles,
  Stethoscope,
  Utensils,
} from 'lucide-react';
import type { DepartmentIconKey } from '../data/departments';

interface DepartmentIconProps {
  icon: DepartmentIconKey;
  size?: number;
}

export function DepartmentIcon({ icon, size = 20 }: DepartmentIconProps) {
  switch (icon) {
    case 'stethoscope':
      return <Stethoscope size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'baby':
      return <Baby size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'heartPulse':
      return <HeartPulse size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'smile':
      return <Smile size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'ear':
      return <Ear size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'eye':
      return <Eye size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'bone':
      return <Bone size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'brain':
      return <Brain size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'activity':
      return <Activity size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'droplets':
      return <Droplets size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'dumbbell':
      return <Dumbbell size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'utensils':
      return <Utensils size={size} strokeWidth={1.9} aria-hidden="true" />;
    case 'apple':
      return <Apple size={size} strokeWidth={1.9} aria-hidden="true" />;
    default:
      return <Stethoscope size={size} strokeWidth={1.9} aria-hidden="true" />;
  }
}
