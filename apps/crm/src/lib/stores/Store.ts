import { configureStore } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import authReducer from "@rofodio/store/auth-slice";
import notificationsReducer from "@rofodio/store/notification-slice";
import emailAuthReducer from "@rofodio/store/email-auth--slice";
import ChatsSlice from "@rofodio/store/chats-slice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    notifications: notificationsReducer,
    emailAuth: emailAuthReducer,
    chats: ChatsSlice,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export { store };
