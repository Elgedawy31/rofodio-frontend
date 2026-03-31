import React, { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";

import {
  readMailBox,
  moveEmail,
  deleteEmail,
  setEmails,
} from "@rofodio/store/email-slice";
import EmailList, { EmailListProps } from "./EmailList";
import NoDataMsg from "./NoDataMsg";
import Loading from "./EmailLoading";
import { Email } from "@rofodio/types/emails";
import { AppDispatch } from "../../store/Store";
import showToast from "@rofodio/utils/show-toast";

// Define the shape of our Redux state
interface RootState {
  email: {
    box: string;
    emails: Email[];
    total: number;
    loading: boolean;
    error: string | null;
  };
}

// Create a wrapper component for EmailList to bypass TypeScript errors
const EmailListWrapper = (props: EmailListProps) => <EmailList {...props} />;

const EmailInbox: React.FC = () => {
  // Use any type for dispatch to avoid Redux Toolkit typing issues
  const dispatch = useDispatch<AppDispatch>();
  const { box, emails, total, loading, error } = useSelector(
    (state: RootState) => state.email
  );
  const [deleted, setDeleted] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [mailsPerPage, setMailsPerPage] = useState<number>(10);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setCurrentPage(1);
    dispatch(setEmails([]));
  }, [box, dispatch]);

  useEffect(() => {
    abortControllerRef.current = new AbortController();

    if (box) {
      dispatch(
        readMailBox({
          box,
          page: currentPage,
          limit: mailsPerPage,
          signal: abortControllerRef.current.signal,
        })
      );
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [currentPage, box, deleted, dispatch]);

  const onDeleteClick = async (uid: number | number[]): Promise<void> => {
    try {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      if (box !== "INBOX.Trash") {
        await dispatch(
          moveEmail({
            uid,
            sourceFolder: box,
            destinationFolder: "INBOX.Trash",
          })
        ).unwrap();
      } else {
        await dispatch(deleteEmail({ box, uid })).unwrap();
      }

      abortControllerRef.current = new AbortController();
      dispatch(
        readMailBox({
          box,
          page: currentPage,
          limit: mailsPerPage,
          signal: abortControllerRef.current.signal,
        })
      );
    } catch (error) {
      showToast("Error during delete operation", "error");

    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!emails.length) {
    return <NoDataMsg />;
  }

  // Use the wrapper component to bypass TypeScript errors
  return (
    <div className="p-4 rounded-3xl bg-white dark:bg-gray-800 transition-colors duration-200">
      <EmailListWrapper
        emails={emails}
        total={total}
        loading={loading}
        error={error}
        currentPage={currentPage}
        mailsPerPage={mailsPerPage}
        setDeleted={setDeleted}
        onPageChange={(page: number) => setCurrentPage(page)}
        onDelete={onDeleteClick}
        onSelect={() => { }}
      />
    </div>
  );
};

export default EmailInbox;
