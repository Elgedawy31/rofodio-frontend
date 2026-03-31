import { Users, Mail, MessageSquare, Shield, Phone, Video, Database, Cloud } from 'lucide-react';

export const getModuleIcon = (module: string) => {
  switch (module) {
    case 'MESSENGER':
      return <MessageSquare className="w-5 h-5" />;
    case 'EMAILS':
      return <Mail className="w-5 h-5" />;
    case 'MEETINGS':
      return <Video className="w-5 h-5" />;
    case 'CRM':
      return <Users className="w-5 h-5" />;
    case 'VAULT':
      return <Shield className="w-5 h-5" />;
    case 'COMMUNICATION':
      return <Phone className="w-5 h-5" />;
    case 'SOLARIS':
      return <Database className="w-5 h-5" />;
    default:
      return <Cloud className="w-5 h-5" />;
  }
};
