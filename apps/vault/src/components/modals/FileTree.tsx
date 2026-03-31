import React, { useState } from 'react';
import { Folder, FolderOpen } from 'lucide-react';

export type FileNode = {
  name: string;
  type: 'file' | 'folder';
  extension?: string;
  children?: FileNode[];
};

type FileTreeProps = {
  data: FileNode[];
};

const FileTree: React.FC<FileTreeProps> = ({ data }) => {
  const FileTreeNode: React.FC<{ node: FileNode; isRoot?: boolean }> = ({ node, isRoot = false }) => {
    const [isOpen, setIsOpen] = useState(true);
    const isFile = node.type === 'file';

    return (
      <div className="">
        <div
          className="flex items-start gap-2 py-1 cursor-pointer"
          onClick={() => !isFile && setIsOpen((prev) => !prev)}
        >
          {!isRoot && <span className="text-defult-500 dark:text-gray-300 pt-1">└─</span>}

          {/* Bordered node container */}
          <div className="flex items-center gap-2 border border-gray-300 rounded-md px-2 py-1 bg-transparent hover:bg-gray-50 hover:text-defult-600  transition">
            {/* Icon */}
            {isFile ? (
              <div className="bg-green-700 text-defult-500 dark:text-gray-300 text-[8px] px-[2px] font-bold rounded-sm ">
                {node.extension?.toUpperCase()}
              </div>
            ) : (
              <div className="bg-[#E4DDFD] p-[2px] rounded-md">
                {isOpen ? (
                  <FolderOpen size={14} className="text-[#5C2D91]" />
                ) : (
                  <Folder size={14} className="text-[#5C2D91]" />
                )}
              </div>
            )}

            {/* Name */}
            <span className="text-sm font-medium text-defult-500 dark:text-gray-300 ">
              {node.name}
              {isFile && node.extension && (
                <span className="text-defult-500 dark:text-gray-300">.{node.extension}</span>
              )}
            </span>
          </div>
        </div>

        {/* Render children */}
        {!isFile && isOpen && node.children && (
          <div className="ml-2">
            {node.children.map((child, index) => (
              <FileTreeNode key={index} node={child} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="text-base text-defult-500 dark:text-gray-300 font-medium py-2">
      {data.map((node, index) => (
        <FileTreeNode key={index} node={node} isRoot />
      ))}
    </div>
  );
};

export default FileTree;
