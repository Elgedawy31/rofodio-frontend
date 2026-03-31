import { configureStore } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import projectsReducer from "@rofodio/store/projects-slice";
import authReducer from "@rofodio/store/auth-slice";
import kanbanReducer from "@rofodio/store/tasks-slice";
import ChatsSlice from "@rofodio/store/chats-slice";
import notificationsReducer from "@rofodio/store/notification-slice";
import FilesSlice from "@rofodio/store/files-slice";
import departmentKanbanReducer from "@rofodio/store/department-kanban-slice";
import eventsReducer from "@rofodio/store/events-slice";
import emailAuthReducer from "@rofodio/store/email-auth--slice";
import emailReducer from "@rofodio/store/email-slice";
import workspaceReducer from "@rofodio/store/workspace-slice";
import postionReducer from "@rofodio/store/position-slice";

const store = configureStore({
  reducer: {
    projects: projectsReducer,
    auth: authReducer,
    chats: ChatsSlice,
    tasks: kanbanReducer,
    notifications: notificationsReducer,
    files: FilesSlice,
    departmentKanban: departmentKanbanReducer,
    events: eventsReducer,
    emailAuth: emailAuthReducer,
    email: emailReducer,
    workspace: workspaceReducer,
    positions: postionReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export { store };
