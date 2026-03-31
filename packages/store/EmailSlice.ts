import { Email, ListWorkspaceEmailsResponse } from "@rofodio/types/emails";
import {
  createSlice,
  createAsyncThunk,
  createSelector,
  PayloadAction,
} from "@reduxjs/toolkit";

const apiBase = `${import.meta.env.VITE_DOMAIN_NAME}/api`;
const baseUrl = `${import.meta.env.VITE_API_BASE_URL}/emails`;

// Type definitions

interface EmailState {
  boxes: string[];
  box: string;
  emails: Email[];
  total: number;
  newMessages: number;
  unseenMessages: number;
  loading: boolean;
  error: string | null;
  allEmails: Email[];
  resetPassword: boolean;
  workspaceEmails: ListWorkspaceEmailsResponse[];
  userEmails: any[];
}

interface ReadMailBoxParams {
  box?: string;
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}

interface ReadEmailParams {
  box: string;
  uid: number;
}

interface MoveEmailParams {
  uid: number | number[];
  sourceFolder: string;
  destinationFolder: string;
}

interface AddFlagParams {
  box: string;
  uid: number | number[];
  flag: string;
}

interface DeleteEmailParams {
  box: string;
  uid: number | number[];
}

interface ResetPasswordParams {
  password: string;
}

interface SendEmailParams {
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  html?: string;
  text?: string;
  attachments?: any[];
  trackingId?: string;
  sourceEmail?: string;
}

interface GetAttachmentParams {
  box: string;
  emailId: string;
  filename: string;
  sourceEmail?: string;
}

interface ImportMailParams {
  // Define based on your mailData structure
  [key: string]: any;
}

// interface CreateUserParams {
//   email: string;
//   password: string;
//   domain: string;
// }

// interface GetUsersEmailsParams {
//   userName: string;
//   password: string;
//   domain: string;
// }

interface DeleteEmailAccountParams {
  email: string;
  domain: string;
  token: string;
  workspace: string;
}

interface ResetUserPasswordParams {
  domain: string;
  email: string;
  password: string;
}

interface ListWorkspaceEmailsParams {
  domain: string;
  token: string;
  workspace: string;
}

interface CreateAdditionalEmailParams {
  domain: string;
  emailData: {
    email: string;
    password: string;
    userId: string;
  };
  token: string;
  workspaceId: string;
}

interface EmailResponse {
  newMessages: number;
  total: number;
  unseenMessages: number;
  success: boolean;
  emails: Email[];
}
// Email operations
export const readMailBox = createAsyncThunk<
  EmailResponse,
  ReadMailBoxParams,
  { rejectValue: string }
>(
  "email/readMailBox",
  async (
    { box = "INBOX", page = 1, limit = 20, signal },
    { rejectWithValue }
  ) => {
    try {
      if (!box) {
        throw new Error("No box selected");
      }

      const response = await fetch(
        `${apiBase}/email/readmailbox/${box}?limit=${limit}&page=${page}`,
        { signal, credentials: "include" }
      );

      // Add this check for unauthorized status
      if (response.status === 401) {
        throw new Error("Authentication failed - session expired");
      }

      const data = await response.json();
      if (!data.success || data.error) {
        throw new Error(data.error);
      }

      return {
        success: true,
        emails: data.emails,
        newMessages: data.newMessages,
        total: data.total,
        unseenMessages: data.unseenMessages,
      };
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        return rejectWithValue("Request cancelled");
      }
      return rejectWithValue((err as Error).message);
    }
  }
);

export const readEmail = createAsyncThunk<
  Email,
  ReadEmailParams,
  { rejectValue: string }
>("email/readEmail", async ({ box, uid }, { rejectWithValue }) => {
  try {
    const response = await fetch(`${apiBase}/email/readmail/${box}/${uid}`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success || data.error) {
      return rejectWithValue(data.error || "Failed to read email");
    }
    return data.email;
  } catch (err) {
    return rejectWithValue((err as Error).message);
  }
});

export const moveEmail = createAsyncThunk<
  {
    uid: number | number[];
    sourceFolder: string;
    destinationFolder: string;
  },
  MoveEmailParams,
  { rejectValue: string }
>(
  "email/moveEmail",
  async ({ uid, sourceFolder, destinationFolder }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${apiBase}/email/moveemail`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sourceFolder, destinationFolder, uid }),
      });
      const data = await response.json();
      if (!data.success || data.error) {
        return rejectWithValue(data.error || "Failed to move email");
      }
      return {
        uid,
        sourceFolder,
        destinationFolder,
      };
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const addFlag = createAsyncThunk<
  {
    uid: number | number[];
    box: string;
    flag: string;
  },
  AddFlagParams,
  { rejectValue: string }
>("email/addFlag", async ({ box, uid, flag }, { rejectWithValue }) => {
  try {
    const response = await fetch(`${apiBase}/email/addflag/${box}`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ flag, uid }),
    });
    const data = await response.json();
    if (!data.success || data.error) {
      return rejectWithValue(data.error || "Failed to add flag");
    }
    return {
      uid,
      box,
      flag,
    };
  } catch (err) {
    return rejectWithValue((err as Error).message);
  }
});

export const deleteEmail = createAsyncThunk<
  { box: string; uid: number | number[] },
  DeleteEmailParams,
  { rejectValue: string }
>("email/delete", async ({ box, uid }, { rejectWithValue }) => {
  try {
    const response = await fetch(`${apiBase}/email/delete/${box}`, {
      method: "DELETE",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ uid }),
    });
    const data = await response.json();
    if (!data.success || data.error) {
      return rejectWithValue(data.error || "Couldn't delete the message");
    }
    return { box, uid };
  } catch (err) {
    return rejectWithValue((err as Error).message);
  }
});

export const sendEmail = createAsyncThunk<
  any,
  SendEmailParams,
  { rejectValue: string }
>(
  "email/sendEmail",
  async (
    { to, cc, bcc, subject, html, text, attachments, trackingId, sourceEmail },
    { rejectWithValue }
  ) => {
    try {
      const response = await fetch(`${apiBase}/email/send`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to,
          cc,
          bcc,
          subject,
          html,
          text,
          attachments: attachments || [],
          trackingId,
          sourceEmail,
        }),
      });
      const data = await response.json();
      if (!data.success || data.error) {
        return rejectWithValue(data.error || "Failed to send email");
      }
      return data;
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const getAttachment = createAsyncThunk<
  {
    blob: Blob;
    filename: string;
    contentType: string | null;
  },
  GetAttachmentParams,
  { rejectValue: string }
>(
  "email/getAttachment",
  async ({ box, emailId, filename, sourceEmail }, { rejectWithValue }) => {
    try {
      const url = new URL(
        `${import.meta.env.VITE_API_URL}${apiBase}/attachment/${box}/${emailId}/filename/${filename}`
      );
      if (sourceEmail) {
        url.searchParams.append("sourceEmail", sourceEmail);
      }

      const response = await fetch(url, {
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json();
        return rejectWithValue(errorData.error || "Failed to get attachment");
      }

      // Return the blob data
      const blob = await response.blob();
      return {
        blob,
        filename,
        contentType: response.headers.get("Content-Type"),
      };
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const importMail = createAsyncThunk(
  "email/importMail",
  async (mailData, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}${apiBase}/import`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(mailData),
        }
      );
      const data = await response.json();
      if (!data.success || data.error) {
        return rejectWithValue(data.error || "Failed to import mail");
      }
      return data;
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

// Boxes
export const getBoxs = createAsyncThunk<
  string[],
  void,
  { rejectValue: string }
>("email/getBoxs", async (_, { rejectWithValue }) => {
  try {
    const response = await fetch(`${apiBase}/email/getboxes`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success || data.error) {
      throw new Error(data.error);
    }
    return data.boxes;
  } catch (err) {
    return rejectWithValue((err as Error).message);
  }
});

export const newBox = createAsyncThunk<
  { name: string; success: boolean },
  string,
  { rejectValue: string }
>("email/newBox", async (folderName, { rejectWithValue }) => {
  try {
    const formattedName =
      folderName.charAt(0).toUpperCase() + folderName.slice(1).toLowerCase();
    const response = await fetch(`${apiBase}/email/newbox/`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: `INBOX.${formattedName}` }),
    });
    const data = await response.json();
    if (!data.success || data.error) {
      return rejectWithValue(data.error || "Failed to create folder");
    }
    return data;
  } catch (err) {
    return rejectWithValue((err as Error).message);
  }
});

export const deleteBox = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("email/deleteBox", async (boxName, { rejectWithValue }) => {
  try {
    const response = await fetch(`${apiBase}/email/deletebox/${boxName}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = await response.json();
    if (!data.success || data.error) {
      return rejectWithValue(data.error || "Failed to delete folder");
    }
    return boxName;
  } catch (err) {
    return rejectWithValue((err as Error).message);
  }
});

export const EmailResetPassword = createAsyncThunk<
  ResetPasswordParams,
  ResetPasswordParams,
  { rejectValue: string }
>("email/resetPassword", async (args, { rejectWithValue }) => {
  try {
    const response = await fetch(`${apiBase}/email/resetpassword`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password: args.password }),
    });
    const data = await response.json();
    if (!response.ok || !data.success || data.error) {
      return rejectWithValue(data.error || "Failed to reset password");
    }
    return args;
  } catch (err) {
    return rejectWithValue((err as Error).message);
  }
});

// Admin
//! those api's were old, wait to make sure is it still applicable or not
// export const createUser = createAsyncThunk<
//   any,
//   CreateUserParams,
//   { rejectValue: string }
// >(
//   "email/createUser",
//   async ({ email, password, domain }, { rejectWithValue }) => {
//     try {
//       const response = await fetch(`${apiBase}/admin/emails/${domain}`, {
//         method: "POST",
//         credentials: "include",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ email, password }),
//       });
//       const data = await response.json();
//       if (!data.success || data.error) {
//         return rejectWithValue(data.error || "Failed to create user");
//       }
//       return data;
//     } catch (error) {
//       return rejectWithValue((error as Error).message);
//     }
//   }
// );

// export const getUsersEmails = createAsyncThunk<
//   any,
//   GetUsersEmailsParams,
//   { rejectValue: string }
// >(
//   "email/getUserEmails",
//   async ({ userName, password, domain }, { rejectWithValue }) => {
//     try {
//       const response = await fetch(`${apiBase}/admin/emails/${domain}`, {
//         method: "GET",
//         credentials: "include",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ userName, password }),
//       });
//       const data = await response.json();
//       if (!data.success || data.error) {
//         return rejectWithValue(data.error || "Failed to fetch user emails");
//       }
//       return data;
//     } catch (error) {
//       return rejectWithValue((error as Error).message);
//     }
//   }
// );

export const deleteEmailAccount = createAsyncThunk<
  any,
  DeleteEmailAccountParams,
  { rejectValue: string }
>(
  "email/deleteEmailAccount",
  async ({ email, domain }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${apiBase}/admin/emails`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, domain }),
      });
      const data = await response.json();
      if (data.status === 1 && data.deleteEmailStatus === 1) {
        return data;
      } else {
        return rejectWithValue(
          data.error_message || "Failed to delete email account"
        );
      }
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const resetUserPassword = createAsyncThunk<
  { status: number; passChangeStatus: number; error_message: string },
  ResetUserPasswordParams,
  { rejectValue: string }
>(
  "email/resetUserPassword",
  async ({ domain, email, password }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${apiBase}/admin/emails/resetpassword`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ domain, email, password }),
      });
      const data = await response.json();
      if (data.status === 1 && data.passChangeStatus === 1) {
        return data;
      } else {
        return rejectWithValue(data.error || "Failed to reset user password");
      }
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

// 1. List Workspace Emails
export const listWorkspaceEmails = createAsyncThunk<
  any,
  ListWorkspaceEmailsParams,
  { rejectValue: string }
>(
  "email/listWorkspaceEmails",
  async ({ domain, token, workspace }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${baseUrl}/${workspace}/${domain}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch workspace emails");
      }

      const data = await response.json();
      return data;
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

// 2. Create Additional Email for Existing User
export const createAdditionalEmail = createAsyncThunk<
  any,
  CreateAdditionalEmailParams,
  { rejectValue: string }
>(
  "email/createAdditionalEmail",
  async ({ domain, emailData, token, workspaceId }, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `${baseUrl}/${workspaceId}/${domain}/additional`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(emailData),
          // credentials: "include",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create additional email");
      }

      const data = await response.json();
      return data;
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

const initialState: EmailState = {
  boxes: [],
  box: "INBOX",
  emails: [],
  total: 0,
  newMessages: 0,
  unseenMessages: 0,
  loading: false,
  error: null,
  allEmails: [],
  resetPassword: false,
  workspaceEmails: [],
  userEmails: [],
};

const emailSlice = createSlice({
  name: "email",
  initialState,
  reducers: {
    setBox: (state, action: PayloadAction<string>) => {
      state.box = action.payload;
    },
    setEmails: (state, action: PayloadAction<Email[]>) => {
      state.emails = action.payload;
    },
    reset: (state) => {
      state.box = "INBOX";
      state.emails = [];
      state.total = 0;
      state.newMessages = 0;
      state.unseenMessages = 0;
      state.loading = false;
      state.error = null;
      state.allEmails = [];
      state.resetPassword = false;
      state.workspaceEmails = [];
      state.userEmails = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(readMailBox.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(readMailBox.fulfilled, (state, action) => {
        state.loading = false;
        // state.box = action.payload.box;
        state.emails = action.payload.emails;
        state.allEmails = action.payload.emails;
        state.total = action.payload.total;
        state.newMessages = action.payload.newMessages;
        state.unseenMessages = action.payload.unseenMessages;
      })
      .addCase(readMailBox.rejected, (state, action) => {
        state.loading = false;
        // Check if error is authentication related
        if (
          action.payload?.includes("Authentication failed") ||
          action.payload?.includes("Unauthorized") ||
          action.payload?.includes("expired")
        ) {
          // Clear local data
          localStorage.removeItem("userData");
          // Reset email state
          state.box = "INBOX";
          state.emails = [];
          state.total = 0;
          state.newMessages = 0;
          state.unseenMessages = 0;
          state.loading = false;
          state.error = "Session expired. Please login again.";
          state.allEmails = [];
          //   window.location.reload(); // Force reload to clear Redux state
        } else if (action.payload !== "Request cancelled") {
          state.error = action.payload || null;
        }
      })
      .addCase(moveEmail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(moveEmail.fulfilled, (state, action) => {
        state.loading = false;
        const { uid } = action.payload;
        state.emails = state.emails.filter((email) =>
          Array.isArray(uid)
            ? !uid.includes(Number(email.uid))
            : email.uid !== Number(uid)
        );
        state.allEmails = state.emails.filter((email) =>
          Array.isArray(uid)
            ? !uid.includes(Number(email.uid))
            : email.uid !== Number(uid)
        );
      })
      .addCase(moveEmail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      .addCase(addFlag.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addFlag.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        const { uid, box, flag } = action.payload;

        // This part needs to be fixed in the original code
        // as state.boxes[box] doesn't exist
        // For now, we'll keep it as is with a type assertion
        const handleAddFlag = (id: number) => {
          const boxEmails = (state.boxes as any)[box]?.emails;
          if (!boxEmails) return;

          const email = boxEmails.find(
            (email: Email) => email.uid.toString() === id.toString()
          );
          if (email) {
            if (!email.flags) {
              email.flags = [flag];
            } else if (!email.flags.includes(flag)) {
              email.flags.push(flag);
              if (flag === "\\Seen") {
                email.seen = true;
              }
            }
          }
        };

        if (Array.isArray(uid)) {
          // Handle multiple emails
          uid.forEach((id) => {
            handleAddFlag(id);
          });
        } else {
          handleAddFlag(uid);
        }
      })
      .addCase(addFlag.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      .addCase(deleteEmail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEmail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      .addCase(deleteEmail.fulfilled, (state, action) => {
        state.loading = false;
        const { uid } = action.payload;
        state.emails = state.emails.filter((email) =>
          Array.isArray(uid)
            ? !uid.includes(Number(email.uid))
            : email.uid !== Number(uid)
        );
        state.allEmails = state.emails.filter((email) =>
          Array.isArray(uid)
            ? !uid.includes(Number(email.uid))
            : email.uid !== Number(uid)
        );
      })
      .addCase(getBoxs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBoxs.fulfilled, (state, action) => {
        state.loading = false;
        state.boxes = action.payload || [];
      })
      .addCase(getBoxs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      .addCase(newBox.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(newBox.fulfilled, (state, action) => {
        state.loading = false;
        state.boxes.push(action.payload.name);
      })
      .addCase(newBox.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      .addCase(deleteBox.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBox.fulfilled, (state, action) => {
        state.loading = false;
        state.box = "INBOX";
        const deletedBox = action.payload;
        state.boxes = state.boxes.filter((box) => box !== deletedBox);
      })
      .addCase(deleteBox.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      .addCase(EmailResetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(EmailResetPassword.fulfilled, (state) => {
        state.loading = false;
        state.resetPassword = true;
        state.error = null;
      })
      .addCase(EmailResetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      // .addCase(createUser.pending, (state) => {
      //   state.loading = true;
      //   state.error = null;
      // })
      // .addCase(createUser.fulfilled, (state) => {
      //   state.loading = false;
      //   state.error = null;
      // })
      // .addCase(createUser.rejected, (state, action) => {
      //   state.loading = false;
      //   state.error = action.payload || null;
      // })
      // .addCase(getUsersEmails.pending, (state) => {
      //   state.loading = true;
      //   state.error = null;
      // })
      // .addCase(getUsersEmails.fulfilled, (state, action) => {
      //   state.loading = false;
      //   state.error = null;
      //   state.userEmails = action.payload;
      // })
      // .addCase(getUsersEmails.rejected, (state, action) => {
      //   state.loading = false;
      //   state.error = action.payload || null;
      // })
      .addCase(deleteEmailAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEmailAccount.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(deleteEmailAccount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      .addCase(resetUserPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetUserPassword.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(resetUserPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      .addCase(listWorkspaceEmails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(listWorkspaceEmails.fulfilled, (state, action) => {
        state.loading = false;
        state.workspaceEmails = action.payload;
      })
      .addCase(listWorkspaceEmails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      .addCase(createAdditionalEmail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createAdditionalEmail.fulfilled, (state, action) => {
        state.loading = false;
        state.userEmails.push(action.payload);
      })
      .addCase(createAdditionalEmail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      });
  },
});

// Selectors with proper typing
interface RootState {
  email: EmailState;
}

const selectEmailState = (state: RootState) => state.email;

export const selectEmailData = createSelector(
  [selectEmailState],
  (emailState) => ({
    box: emailState?.box || "INBOX",
    unseenMessages: emailState?.unseenMessages || 0,
    boxes: emailState?.boxes || [], // This is returning empty array
  })
);

export const selectLoadingState = createSelector(
  [selectEmailState],
  (emailState) => emailState?.loading
);

export const selectEmailError = createSelector(
  [selectEmailState],
  (emailState) => emailState?.error
);

export const selectAllEmails = createSelector(
  [selectEmailState],
  (emailState) => emailState?.allEmails || []
);

export const selectTotalEmails = createSelector(
  [selectEmailState],
  (emailState) => emailState?.total || 0
);

export const { setBox, setEmails, reset } = emailSlice.actions;
export default emailSlice.reducer;
