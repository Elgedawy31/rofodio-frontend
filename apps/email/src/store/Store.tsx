import { configureStore } from "@reduxjs/toolkit";
import emailAuthReducer from "@rofodio/store/email-auth--slice";
import emailReducer from "@rofodio/store/email-slice";
import { useDispatch } from "react-redux";
import authReducer from "@rofodio/store/auth-slice";
import notificationsReducer from "@rofodio/store/notification-slice";
import workspaceReducer from "@rofodio/store/workspace-slice";
import ChatsSlice from "@rofodio/store/chats-slice";

export const store = configureStore({
  reducer: {
    emailAuth: emailAuthReducer,
    email: emailReducer,
    auth: authReducer,
    notifications: notificationsReducer,
    workspace: workspaceReducer,
    chats: ChatsSlice
  },
  //   middleware: (getDefaultMiddleware) =>
  //     getDefaultMiddleware({
  //       serializableCheck: false,
  //     }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();
