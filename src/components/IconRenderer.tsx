import React from 'react';
import * as LucideIcons from 'lucide-react';

interface IconRendererProps {
  name: string;
  className?: string;
  size?: number;
}

export const IconRenderer: React.FC<IconRendererProps> = ({ name, className = 'w-5 h-5', size }) => {
  // Map common strings to Lucide icon components
  const iconMap: Record<string, any> = {
    Wifi: LucideIcons.Wifi,
    Network: LucideIcons.Network,
    Wrench: LucideIcons.Wrench,
    Monitor: LucideIcons.Monitor,
    Globe: LucideIcons.Globe,
    Layers: LucideIcons.Layers,
    ShieldCheck: LucideIcons.ShieldCheck,
    Server: LucideIcons.Server,
    Cpu: LucideIcons.Cpu,
    Sparkles: LucideIcons.Sparkles,
    Phone: LucideIcons.Phone,
    Mail: LucideIcons.Mail,
    MapPin: LucideIcons.MapPin,
    Clock: LucideIcons.Clock,
    CheckCircle2: LucideIcons.CheckCircle2,
    Check: LucideIcons.Check,
    ArrowRight: LucideIcons.ArrowRight,
    Zap: LucideIcons.Zap,
    Lock: LucideIcons.Lock,
    Settings: LucideIcons.Settings,
    Package: LucideIcons.Package,
    Users: LucideIcons.Users,
    FileText: LucideIcons.FileText,
    HelpCircle: LucideIcons.HelpCircle,
    Activity: LucideIcons.Activity,
    LogOut: LucideIcons.LogOut,
    Plus: LucideIcons.Plus,
    Trash2: LucideIcons.Trash2,
    Edit: LucideIcons.Edit,
    Search: LucideIcons.Search,
    Download: LucideIcons.Download,
    Upload: LucideIcons.Upload,
    RefreshCw: LucideIcons.RefreshCw,
    MessageSquare: LucideIcons.MessageSquare,
    Eye: LucideIcons.Eye,
    EyeOff: LucideIcons.EyeOff,
    Send: LucideIcons.Send,
    Radio: LucideIcons.Radio,
    HardDrive: LucideIcons.HardDrive,
    Database: LucideIcons.Database,
    Shield: LucideIcons.Shield,
    Camera: LucideIcons.Camera
  };

  const Component = iconMap[name] || (LucideIcons as any)[name] || LucideIcons.Layers;
  return <Component className={className} size={size} />;
};
