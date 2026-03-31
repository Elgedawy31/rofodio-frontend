import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@rofodio/store/auth-slice";
import notificationsReducer from "@rofodio/store/notification-slice";
import FilesSlice from "@rofodio/store/files-slice";
import eventsReducer from "@rofodio/store/events-slice";
import ChatsSlice from "@rofodio/store/chats-slice";

import emailAuthReducer from "@rofodio/store/email-auth--slice";
// import projectsReducer from "@rofodio/store/projects-slice";
// import kanbanReducer from "@rofodio/store/tasks-slice";


export const store = configureStore({
  reducer: {
    // projects: projectsReducer,
    auth: authReducer,
    notifications: notificationsReducer,
    chats: ChatsSlice,
    files: FilesSlice,
    events: eventsReducer,
    emailAuth: emailAuthReducer,
    // tasks: kanbanReducer
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
