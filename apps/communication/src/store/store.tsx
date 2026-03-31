import { configureStore } from "@reduxjs/toolkit";
import contactsReducer from "@rofodio/store/contacts-slice";
import smsReducer from "./slices/smsSlice.js";
import authReducer from "@rofodio/store/auth-slice";
import notificationsReducer from "@rofodio/store/notification-slice";
import phoneNumbersReducer from "./slices/phoneNumbersSlice.js";
import emailAuthReducer from "@rofodio/store/email-auth--slice";
import emailReducer from "@rofodio/store/email-slice";
import ChatsSlice from "@rofodio/store/chats-slice";

export const store = configureStore({
  reducer: {
    contacts: contactsReducer,
    sms: smsReducer,
    phoneNumbers: phoneNumbersReducer,
    auth: authReducer,
    notifications: notificationsReducer,
    emailAuth: emailAuthReducer,
    box: emailReducer,
    chats: ChatsSlice
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
