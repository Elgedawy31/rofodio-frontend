import { configureStore } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import ChatsSlice from "@rofodio/store/chats-slice";
import authReducer from "@rofodio/store/auth-slice";
import notificationsReducer from "@rofodio/store/notification-slice";
import projectsReducer from "@rofodio/store/projects-slice";
import kanbanReducer from "@rofodio/store/tasks-slice";


const store = configureStore({
  reducer: {
    auth: authReducer,
    chats: ChatsSlice,
    notifications: notificationsReducer,
    projects: projectsReducer,
    tasks: kanbanReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export { store };
