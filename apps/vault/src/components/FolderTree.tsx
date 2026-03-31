import React, { useState } from 'react';
import FolderIcon from './FolderIcon';

interface FolderTreeProps {
  data: FolderNode[];
  className?: string;
}

interface FolderNode {
  id: string;
  name: string;
  children?: FolderNode[];
}

const FolderTree: React.FC<FolderTreeProps> = ({ data, className = '' }) => {
  return (
    <div className={`folder-tree ${className}`}>
      {data.map((node, index) => (
        <FolderTreeNode key={node.id} node={node} level={0} isFirstOfLevel={index === 0} />
      ))}
    </div>
  );
};

interface FolderTreeNodeProps {
  node: FolderNode;
  level: number;
  isFirstOfLevel?: boolean;
}

const FolderTreeNode: React.FC<FolderTreeNodeProps> = ({ node, level, isFirstOfLevel = false }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div>
      <div
        className="flex items-center cursor-pointer py-[6px] "
        style={{ paddingLeft: `${level * 18}px` }}
        onClick={toggleOpen}
      >
        <div className="relative flex items-center rounded-lg px-2 py-1 border border-borderColor dark:border-[#4b5563]">
          {level > 0 && (
            <span
              className={`tree-line absolute w-[10px] ${isFirstOfLevel ? 'h-4 -top-1 ' : 'h-12 -top-9 '} border-1 border-borderColor dark:border-[#4b5563] border-t-0 border-r-0 -left-[15px]`}
            ></span>
          )}
          <FolderIcon width={24} height={24} color="#6FA1EA" />
          <span className="ml-2 text-secondaryText dark:text-[#e5e5ea] font-medium">{node.name}</span>
        </div>
      </div>
      {isOpen && node.children && (
        <div>
          {node.children.map((childNode, index) => (
            <FolderTreeNode
              key={childNode.id}
              node={childNode}
              level={level + 1}
              isFirstOfLevel={index === 0}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FolderTree;
