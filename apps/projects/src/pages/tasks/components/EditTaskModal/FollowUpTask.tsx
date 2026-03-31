import React, { forwardRef, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUploadMedia } from '@/lib/actions/upload.actions';
import { usePushNote, useDeleteNote } from '@/lib/actions/tasks.actions';
import PreviewImage from '@/components/client/PreviewImage/PreviewImage';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import ImagePreviewWrapper from '@/components/client/PreviewImage/ImagePreviewWrapper';

interface Note {
  _id: string;
  writer: string;
  note: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

interface FollowUpTaskProps {
  taskId?: string;
  notes?: Note[];
  onClose?: () => void;
}

export interface FollowUpTaskRef {
  submitForm: () => void;
}

const FollowUpTask = forwardRef<FollowUpTaskRef, FollowUpTaskProps>(
  ({ taskId, notes: initialNotes = [], onClose }, ref) => {
    const [notes, setNotes] = useState<Note[]>(initialNotes);
    const [title, setTitle] = useState('');
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const notesContainerRef = useRef<HTMLDivElement>(null);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);

    // State for image preview lightbox
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewImageUrl, setPreviewImageUrl] = useState('');

    // Use hooks from task actions
    const { uploadMedia, isPending: isUploading } = useUploadMedia();
    const { pushNote, isPending: isPushing } = usePushNote({ taskId: taskId || '' });
    const { deleteNote } = useDeleteNote({
      taskId: taskId || '',
      noteId: isDeleting || ''
    });

    // Update local state when initialNotes changes
    useEffect(() => {
      if (initialNotes && initialNotes.length > 0) {
        setNotes(initialNotes);
      }
    }, [initialNotes]);

    // Handle opening image preview
    const handleImageClick = (imageUrl: string) => {
      setPreviewImageUrl(imageUrl);
      setPreviewOpen(true);
    };

    // Handle image selection
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
          setErrorMessage('Image size should be less than 5MB');
          return;
        }

        setSelectedImage(file);
        const reader = new FileReader();
        reader.onload = () => {
          setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
        setErrorMessage('');
      }
    };

    // Remove selected image
    const handleRemoveImage = () => {
      setSelectedImage(null);
      setImagePreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };

    // Scroll to bottom of notes container
    const scrollToBottom = () => {
      if (notesContainerRef.current) {
        notesContainerRef.current.scrollTop = notesContainerRef.current.scrollHeight;
      }
    };

    // Add a new note
    const addNote = async () => {
      if (!taskId) {
        setErrorMessage('Task ID is missing');
        return;
      }

      if (!title.trim() && !selectedImage) {
        setErrorMessage('Please enter a note or select an image');
        return;
      }

      setIsSubmitting(true);
      try {
        let imageUrl = '';

        // If there's an image, upload it first
        if (selectedImage) {
          const formData = new FormData();
          formData.append('image', selectedImage);

          const response = await uploadMedia(formData);
          imageUrl = response.data.url;
        }

        // Add the new note using the pushNote hook
        const response = await pushNote({
          note: title.trim(),
          image: imageUrl || undefined
        } as any);

        // If the response contains updated notes, update our local state
        if (response && response.notes) {
          setNotes(response.notes);
        }

        toast.success('Note added successfully');

        // Reset form
        setTitle('');
        handleRemoveImage();
        setErrorMessage('');

        // Scroll to the bottom of the notes container
        setTimeout(scrollToBottom, 100);
      } catch (error) {
        console.error('Error adding note:', error);
        toast.error('Failed to add note');
        setErrorMessage('Failed to add note');
      } finally {
        setIsSubmitting(false);
      }
    };

    // Handle note deletion
    const handleDeleteNote = async (noteId: string) => {
      if (!taskId) {
        toast.error('Task ID is missing');
        return;
      }

      try {
        setIsDeleting(noteId);

        // Call the deleteNote hook
        const response = await deleteNote({} as any);

        // Update the notes list if deletion was successful
        if (response && response.notes) {
          setNotes(response.notes);
        } else {
          // Fallback to filtering locally if API doesn't return updated notes
          setNotes(prevNotes => prevNotes.filter(note => note._id !== noteId));
        }

        toast.success('Note deleted successfully');
      } catch (error) {
        console.error('Error deleting note:', error);
        toast.error('Failed to delete note');
      } finally {
        setIsDeleting(null);
      }
    };

    // Handle keydown event for submitting with Enter key
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        addNote();
      }
    };

    React.useImperativeHandle(ref, () => ({
      submitForm: addNote
    }));

    return (
      <div className="flex flex-col h-full">
        {/* Image Lightbox Preview */}
        <ImagePreviewWrapper
          open={previewOpen}
          setOpen={setPreviewOpen}
          imageUrl={previewImageUrl}
          onLightboxOpen={() => {
            // Tell parent modal to temporarily disable outside click closing
            document.body.classList.add('lightbox-active');
          }}
          onLightboxClose={() => {
            // Re-enable outside click closing
            document.body.classList.remove('lightbox-active');
          }}
        />

        {/* Notes container - Display at the top */}
        <div className="flex-1 space-y-4 overflow-auto mb-6">
          <div className="flex justify-between items-center mb-2 sticky top-0 bg-white dark:bg-gray-800 py-2 z-10">
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200">Follow-up Notes</h3>
            <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 text-xs py-1 px-2 rounded-full">
              {notes.length} {notes.length === 1 ? 'note' : 'notes'}
            </div>
          </div>

          <div
            ref={notesContainerRef}
            className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent"
          >
            {notes.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-10 px-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center"
              >
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                  </svg>
                </div>
                <p className="text-gray-500 dark:text-gray-400 font-medium">No notes yet</p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
                  Add your first note below
                </p>
              </motion.div>
            ) : (
              <AnimatePresence initial={false}>
                {/* Sort notes by creation date (oldest first) */}
                {[...notes]
                  .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
                  .map((note) => (
                    <motion.div
                      key={note._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-lg overflow-hidden"
                    >
                      <div className="flex flex-col bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                        {note.image && (
                          <div className="w-full">
                            <img
                              src={note.image}
                              alt={note.note}
                              className="w-full h-auto object-cover rounded-t-lg max-h-60 cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={() => handleImageClick(note.image as string)}
                            />
                          </div>
                        )}

                        <div className="p-4">
                          {note.note && (
                            <p className="text-gray-800 dark:text-gray-200">{note.note}</p>
                          )}

                          <div className="flex justify-between items-center mt-3">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {formatDistanceToNow(new Date(note.createdAt), { addSuffix: true })}
                            </span>

                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleDeleteNote(note._id)}
                              disabled={isDeleting === note._id}
                              className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            >
                              {isDeleting === note._id ? (
                                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                              ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="3 6 5 6 21 6"></polyline>
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                              )}
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Input area - Fixed at the bottom */}
        <div className="mt-auto">
          {/* Error message */}
          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-red-500 text-sm mb-2"
              >
                {errorMessage}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Image preview */}
          <AnimatePresence>
            {imagePreview && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="relative mb-3 rounded-md overflow-hidden border border-gray-200 dark:border-gray-700"
              >
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-32 object-cover"
                />
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-1 right-1 bg-gray-800/60 backdrop-blur-sm text-white p-1 rounded-full hover:bg-red-600"
                  disabled={isSubmitting || isUploading}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input field with buttons */}
          <div className="flex items-center gap-2 relative">
            <div className="flex-1 relative">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a note..."
                className="w-full pl-4 pr-10 py-3 bg-gray-100 dark:bg-gray-700 rounded-full border border-transparent focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 dark:text-white transition-all duration-200"
                disabled={isSubmitting || isUploading || isPushing}
              />
            </div>

            {/* Upload image button */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative"
            >
              <input
                id="file-upload"
                name="file-upload"
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="sr-only"
                onChange={handleImageChange}
                disabled={isSubmitting || isUploading || isPushing}
              />
              <label
                htmlFor="file-upload"
                className={`flex items-center justify-center w-10 h-10 rounded-full ${selectedImage ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'} cursor-pointer hover:bg-blue-50 dark:hover:bg-gray-600 transition-colors`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </label>
            </motion.div>

            {/* Send button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={addNote}
              disabled={isSubmitting || isUploading || isPushing || (!title.trim() && !selectedImage)}
              className={`flex items-center justify-center w-10 h-10 rounded-full ${title.trim() || selectedImage
                ? 'bg-blue-600 dark:bg-blue-500 text-white'
                : 'bg-gray-200 dark:bg-gray-600 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                } transition-colors`}
              aria-label="Send note"
            >
              {isSubmitting || isUploading || isPushing ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>

                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    );
  }
);

FollowUpTask.displayName = 'FollowUpTask';

export default FollowUpTask;