import {
  Accessibility,
  Activity,
  Ambulance,
  Baby,
  Bone,
  Dumbbell,
  HeartHandshake,
  Home,
  Microscope,
  ShieldPlus,
  Stethoscope,
  Syringe,
  Users,
} from 'lucide-react';

interface ServiceIconProps {
  slug: string;
  size?: number;
}

export function ServiceIcon({ slug, size = 18 }: ServiceIconProps) {
  switch (slug) {
    case 'fracture-care':
      return <Bone size={size} aria-hidden="true" />;
    case 'joint-pain-treatment':
      return <Syringe size={size} aria-hidden="true" />;
    case 'rheumatoid-arthritis':
    case 'rheumatoid-arthritis-management':
      return <ShieldPlus size={size} aria-hidden="true" />;
    case 'sports-injuries':
      return <Activity size={size} aria-hidden="true" />;
    case 'physiotherapy-rehabilitation':
      return <Dumbbell size={size} aria-hidden="true" />;
    case 'spine-surgery':
      return <Accessibility size={size} aria-hidden="true" />;
    case 'hip-knee-replacement':
      return <HeartHandshake size={size} aria-hidden="true" />;
    case 'diagnostic-services':
      return <Microscope size={size} aria-hidden="true" />;
    case 'general-medicine':
      return <Stethoscope size={size} aria-hidden="true" />;
    case 'pediatric-care':
      return <Baby size={size} aria-hidden="true" />;
    case 'geriatric-care':
      return <Users size={size} aria-hidden="true" />;
    case 'home-visit-consultation':
      return <Home size={size} aria-hidden="true" />;
    case 'ambulance-services':
      return <Ambulance size={size} aria-hidden="true" />;
    default:
      return <Stethoscope size={size} aria-hidden="true" />;
  }
}
