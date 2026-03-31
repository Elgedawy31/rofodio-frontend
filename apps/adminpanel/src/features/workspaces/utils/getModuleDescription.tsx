export const getModuleDescription = (module: string, config: any) => {
  const moduleConfig = config?.modules?.[module];

  switch (module) {
    case 'MESSENGER':
      return `Message retention: ${moduleConfig?.limits?.retention || 'N/A'} days`;
    case 'EMAILS':
      return `${moduleConfig?.limits?.countQouta?.toLocaleString() || 'Unlimited'} emails - ${moduleConfig?.limits?.storageQouta || 'Unlimited'} GB storage`;
    case 'MEETINGS':
      return `${moduleConfig?.limits?.minutes?.toLocaleString() || 'Unlimited'} minutes per month`;
    case 'CRM':
      return `${moduleConfig?.limits?.contacts?.toLocaleString() || 'Unlimited'} contacts - ${moduleConfig?.limits?.projects?.toLocaleString() || 'Unlimited'} projects`;
    case 'VAULT':
      return `${moduleConfig?.limits?.storageQouta || 'Unlimited'} GB storage - Max file: ${moduleConfig?.limits?.maxFileSize || 'Unlimited'} MB`;
    case 'COMMUNICATION':
      return `${moduleConfig?.limits?.callMinutes?.toLocaleString() || 'Unlimited'} call minutes - ${moduleConfig?.limits?.sms?.toLocaleString() || 'Unlimited'} SMS`;
    case 'SOLARIS':
      return `${moduleConfig?.limits?.tokens?.toLocaleString() || 'Unlimited'} tokens`;
    default:
      return 'Full access to module features';
  }
};
