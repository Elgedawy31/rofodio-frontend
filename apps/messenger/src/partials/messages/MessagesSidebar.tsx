import React, { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store/Store";
import DirectMessages from "./DirectMessages";
import Channels from "./Channels";
import Groups from "./Groups";
import CreateEntityModal from "./models/CreateEntityModal";
import {
  setSearchTerm,
  fetchChannels,
  fetchGroups,
  createChannel,
  createGroup,
  updateChannel,
  deleteChannel,
  addChannelMembers,
  removeChannelMembers,
  updateGroup,
  deleteGroup,
  addGroupMembers,
  removeGroupMembers,
} from "@rofodio/store/chats-slice";
import { fetchProjectById } from "@rofodio/store/projects-slice";
import EditEntityModal from "./models/EditEntityModal";
import { Channel, CreateEntity, Group, Message } from "@rofodio/types/messages";
import { Search } from "lucide-react";

interface MessagesSidebarProps {
  msgSidebarOpen: boolean;
  setMsgSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setMsgReplyingTo: React.Dispatch<React.SetStateAction<Message | null>>;
}

function MessagesSidebar({
  msgSidebarOpen,
  setMsgSidebarOpen,
  setMsgReplyingTo,
}: MessagesSidebarProps) {
  const [isDesktop, setIsDesktop] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Check if screen is desktop size (md breakpoint)
  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');
    setIsDesktop(mediaQuery.matches);

    const handleResize = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
    };

    mediaQuery.addEventListener('change', handleResize);

    // Check for dark mode
    const isDark = document.documentElement.classList.contains('dark');
    setIsDarkMode(isDark);

    // Optional: Listen for dark mode changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const isDark = document.documentElement.classList.contains('dark');
          setIsDarkMode(isDark);
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => {
      mediaQuery.removeEventListener('change', handleResize);
      observer.disconnect();
    };
  }, []);
  const dispatch = useDispatch<AppDispatch>();
  const { searchTerm } = useSelector((state: RootState) => state.chats);
  const { users } = useSelector((state: RootState) => state.auth);

  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalType, setModalType] = useState<string | null>(null);

  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);

  const [formData, setFormData] = useState<CreateEntity>({
    name: "",
    members: [],
    projectId: modalType === "channel" ? "" : undefined,
  });

  const handleChannelEditClick = (e: React.MouseEvent, channel: Channel) => {
    e.stopPropagation();
    setEditingChannel(channel);
  };
  const handleGroupEditClick = (e: React.MouseEvent, group: Group) => {
    e.stopPropagation();
    setEditingGroup(group);
  };

  useEffect(() => {
    dispatch(fetchChannels());
    dispatch(fetchGroups());
  }, [dispatch]);

  const handleCreateEntity = (formData: CreateEntity) => {
    if (modalType === "group") {
      dispatch(createGroup(formData));
    } else if (modalType === "channel") {
      dispatch(createChannel(formData));
    }
    setModalOpen(false);
  };

  const openCreationModal = (type: string) => {
    setModalType(type);
    setModalOpen(true);
  };

  const onClose = () => {
    setFormData({
      name: "",
      members: [],
      projectId: modalType === "channel" ? "" : undefined,
    });
    setModalOpen(false);
  };

  // Channel handlers
  const handleChannelSubmit = async ({
    entityId,
    name,
    membersToAdd,
    membersToRemove,
  }: {
    entityId: string;
    name: string;
    membersToAdd: string[];
    membersToRemove: string[];
  }) => {
    const { pathname } = window.location;
    const projectId = editingChannel?.projectId?.id;

    // Update channel name
    await dispatch(updateChannel({ channelId: entityId, name })).then(() => {
      if (pathname.includes("project-details") && projectId) {
        dispatch(fetchProjectById(projectId));
      }
    });

    // Add members if needed
    if (membersToAdd.length > 0) {
      await dispatch(
        addChannelMembers({
          channelId: entityId,
          members: membersToAdd,
        })
      ).then(() => {
        if (pathname.includes("project-details") && projectId) {
          dispatch(fetchProjectById(projectId));
        }
      });
    }

    // Remove members if needed
    if (membersToRemove.length > 0) {
      await dispatch(
        removeChannelMembers({
          channelId: entityId,
          members: membersToRemove,
        })
      ).then(() => {
        if (pathname.includes("project-details") && projectId) {
          dispatch(fetchProjectById(projectId));
        }
      });
    }
  };

  const handleChannelDelete = async (entityId: string) => {
    const { pathname } = window.location;
    const projectId = editingChannel?.projectId?.id;

    await dispatch(deleteChannel(entityId)).then(() => {
      if (pathname.includes("project-details") && projectId) {
        dispatch(fetchProjectById(projectId));
      }
    });
  };

  // Group handlers
  const handleGroupSubmit = async ({
    entityId,
    name,
    membersToAdd,
    membersToRemove,
  }: {
    entityId: string;
    name: string;
    membersToAdd: string[];
    membersToRemove: string[];
  }) => {
    // Update group name
    await dispatch(updateGroup({ groupId: entityId, name }));

    // Add members if needed
    if (membersToAdd.length > 0) {
      await dispatch(
        addGroupMembers({ groupId: entityId, members: membersToAdd })
      );
    }

    // Remove members if needed
    if (membersToRemove.length > 0) {
      await dispatch(
        removeGroupMembers({
          groupId: entityId,
          members: membersToRemove,
        })
      );
    }
  };

  const handleGroupDelete = async (entityId: string) => {
    await dispatch(deleteGroup(entityId));
  };

  return (
    <>
      <div
        id="messages-sidebar"
        style={{
          position: isDesktop ? 'static' : 'absolute',
          zIndex: 20,
          top: isDesktop ? 'auto' : 0,
          bottom: isDesktop ? 'auto' : 0,
          width: isDesktop ? 'auto' : '100%',
          marginRight: '-1px',
          transform: isDesktop ? 'translateX(0)' : (msgSidebarOpen ? 'translateX(0)' : 'translateX(-100%)'),
          transitionProperty: 'transform',
          transitionDuration: '200ms',
          transitionTimingFunction: 'ease-in-out'
        }}
      >
        <div style={{
          position: 'sticky',
          top: '4rem', // 16px
          backgroundColor: isDarkMode ? '#151D2C' : 'white',
          overflowX: 'hidden',
          overflowY: 'auto',
          scrollbarWidth: 'none', // no-scrollbar
          flexShrink: 0,
          borderRightWidth: '1px',
          borderRightColor: isDarkMode ? 'rgba(75, 85, 99, 0.6)' : '#e5e7eb', // dark:border-gray-700/60 : border-gray-200
          width: isDesktop ? (window.innerWidth >= 1280 ? '20rem' : '18rem') : 'auto',
          height: 'calc(100dvh - 64px)'
        }}>
          <div style={{ padding: '1rem', marginTop: '1rem' }}>
            <form style={{ position: 'relative' }}>
              <label htmlFor="msg-search" style={{ position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', borderWidth: '0' }}>
                Search
              </label>
              <input
                id="msg-search"
                style={{
                  width: '100%',
                  paddingLeft: '2.25rem', // pl-9
                  backgroundColor: isDarkMode ? '#1f2937' : 'white', // dark:bg-gray-800 : bg-white
                  borderRadius: '0.375rem', // form-input typically has this
                  borderWidth: '1px',
                  borderColor: isDarkMode ? '#4b5563' : '#d1d5db',
                  padding: '0.5rem 0.75rem'
                }}
                type="search"
                placeholder="Search…"
                value={searchTerm}
                onChange={(e) => dispatch(setSearchTerm(e.target.value))}
              />
              <button
                style={{
                  position: 'absolute',
                  inset: 0,
                  right: 'auto'
                }}
                type="submit"
                aria-label="Search"
              >
                <Search size={18} style={{
                  flexShrink: 0,
                  color: isDarkMode ? '#6b7280' : '#9ca3af', // dark:text-gray-500 : text-gray-400
                  marginLeft: '0.75rem',
                  marginRight: '0.5rem'
                }} />
              </button>
            </form>
            <DirectMessages
              setMsgSidebarOpen={setMsgSidebarOpen}
              setMsgReplyingTo={setMsgReplyingTo}
            />
            <Channels
              setMsgSidebarOpen={setMsgSidebarOpen}
              openModal={() => openCreationModal("channel")}
              handleEditClick={handleChannelEditClick}
              setMsgReplyingTo={setMsgReplyingTo}
            />
            <Groups
              setMsgSidebarOpen={setMsgSidebarOpen}
              openModal={() => openCreationModal("group")}
              handleEditClick={handleGroupEditClick}
              setMsgReplyingTo={setMsgReplyingTo}
            />
          </div>
        </div>
      </div>

      {/* channel and group creation  */}
      <CreateEntityModal
        formData={formData}
        setFormData={setFormData}
        isOpen={modalOpen}
        onClose={onClose}
        type={modalType}
        onSubmit={handleCreateEntity}
      />

      {/* Channel and group editing using the unified EditEntityModal */}
      {editingChannel && (
        <EditEntityModal
          isOpen={!!editingChannel}
          onClose={() => setEditingChannel(null)}
          entity={editingChannel}
          allUsers={users}
          entityType="channel"
          projectId={editingChannel.projectId?.id}
          onSubmit={handleChannelSubmit}
          onDelete={handleChannelDelete}
        />
      )}

      {/* Group editing using the unified EditEntityModal */}
      {editingGroup && (
        <EditEntityModal
          isOpen={!!editingGroup}
          onClose={() => setEditingGroup(null)}
          entity={editingGroup}
          allUsers={users}
          entityType="group"
          onSubmit={handleGroupSubmit}
          onDelete={handleGroupDelete}
        />
      )}
    </>
  );
}

export default MessagesSidebar;
