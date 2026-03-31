import React from 'react';

interface SectionHeadProps {
  title: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  iconSize?: number;
  className?: string;
  titleClassName?: string;
  iconClassName?: string;
  style?: React.CSSProperties;
}

const SectionHead: React.FC<SectionHeadProps> = ({
  title,
  icon: Icon,
  iconSize = 24,
  className = '',
  titleClassName = '',
  iconClassName = '',
  style,
}) => {
  const defaultClassName = 'flex items-center gap-2 text-mainText dark:text-gray-200';
  const defaultTitleClassName = 'text-2xl font-semibold';

  return (
    <div className={`${defaultClassName} ${className}`.trim()} style={style}>
      {Icon && <Icon size={iconSize} className={iconClassName} />}
      <h2 className={`${defaultTitleClassName} ${titleClassName}`.trim()}>{title}</h2>
    </div>
  );
};

export default SectionHead;
