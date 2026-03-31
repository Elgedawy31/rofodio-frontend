import { useEffect, useState, useRef, KeyboardEvent } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Phone, Clock, Calendar, Play, PhoneIncoming, PhoneOutgoing, StickyNote, Tags, Plus, X } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { getAuthHeaders } from "@rofodio/utils/utils";
import moment from "moment";
import showToast from "@rofodio/utils/show-toast";
import NoDataMsg from "@rofodio/ui/no-data";
import LoadingSpinner from '@rofodio/ui/loading-spinner'

interface CallNote {
  id: string;
  content: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}


function CallDetails() {
  const [call, setCall] = useState<any>();
  const { id } = useParams();

  // Notes state
  const [showAddNote, setShowAddNote] = useState(false);
  const [noteContent, setNoteContent] = useState("");
  const [noteCategory, setNoteCategory] = useState("");
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);

  // Tags state
  const [showAddTag, setShowAddTag] = useState(false);
  const [isTagDropdownOpen, setIsTagDropdownOpen] = useState(false);
  const [isSubmittingTag, setIsSubmittingTag] = useState(false);
  const [customTag, setCustomTag] = useState("");
  const [loading, setLoading] = useState(false);
  const tagInputRef = useRef<HTMLInputElement>(null);
  const [tagOptions] = useState([
    "Important", "Follow-up", "Resolved", "Pending", "Technical",
    "Sales", "Support", "Meeting", "Urgent", "Customer"
  ]);

  const fetchCall = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL
        }/phone/calls/${id}`,
        getAuthHeaders()
      );
      setCall(response.data);
    } catch (err) {
      showToast("Failed to fetch call details", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCall();
  }, [id]);


  const addNoteToCall = async () => {
    if (!id || !noteContent || !noteCategory) {
      return;
    }

    setIsSubmittingNote(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/phone/calls/${call?.twilioSid}/notes`,
        {
          content: noteContent,
          category: noteCategory,
        },
        getAuthHeaders()
      );

      // Update the call object with the new note
      setCall({
        ...call,
        notes: [...(call.notes || []), response.data]
      });

      // Reset form
      setNoteContent("");
      setNoteCategory("");
      setShowAddNote(false);
      showToast("Note added successfully", "success");
      fetchCall(); // Refresh call data to get the latest notes
    } catch (error) {
      console.error("Error adding note to call:", error);
      showToast("Failed to add note to call", "error");
    } finally {
      setIsSubmittingNote(false);
    }
  };

  // Function to update tags for the call
  const updateCallTags = async (newTags: string[]) => {
    if (!id) {
      return;
    }

    setIsSubmittingTag(true);
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/phone/calls/${call?.twilioSid}/tags`,
        { tags: newTags },
        getAuthHeaders()
      );

      // Update the call object with the new tags
      setCall({
        ...call,
        tags: response.data.tags || newTags
      });

      showToast("Tags updated successfully", "success");
    } catch (error) {
      console.error("Error updating tags for call:", error);
      showToast("Failed to update tags for call", "error");
    } finally {
      setIsSubmittingTag(false);
    }
  };

  // Function to handle adding a custom tag
  const handleAddCustomTag = () => {
    if (isSubmittingTag || !customTag.trim()) return;

    // Check if tag already exists
    if (call.tags && call.tags.includes(customTag.trim())) {
      showToast("Tag already exists", "error");
      return;
    }

    const newTags = [...(call.tags || []), customTag.trim()];
    updateCallTags(newTags);
    setCustomTag("");

    // Focus back on input after adding
    if (tagInputRef.current) {
      tagInputRef.current.focus();
    }
  };

  // Handle key press for custom tag input
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustomTag();
    }
  };
  return (
    <div className="p-6 bg-mainBg dark:bg-gray-900 min-h-screen">
      <PageHeader>
        <div className="flex items-center gap-2">
          <Phone className="text-gray-600 dark:text-gray-300" size={24} />
          <h2 className="text-lg font-medium dark:text-white">Call Details</h2>
        </div>
      </PageHeader>

      {loading ? <LoadingSpinner /> : <>
        {call ? (
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow space-y-8">
            {/* Call Information Section */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-gray-500 dark:text-gray-300" />
                <h3 className="text-lg text-gray-500 dark:text-gray-300 font-semibold">Call Information</h3>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-500 p-6">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">From</label>
                      <p className="text-gray-700 dark:text-gray-200">{call?.fromName ? call?.fromName + ':' : ''} {call.from}</p>
                    </div>
                    <div>
                      <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">To</label>
                      <p className="text-gray-700 dark:text-gray-200">{call?.toName ? call?.toName + ':' : ''} {call.to}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Direction</label>
                      <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${call.direction === "inbound"
                        ? "bg-green-50 text-green-600 dark:bg-green-900/30"
                        : "bg-blue-50 text-blue-600 dark:bg-blue-900/30"
                        }`}>
                        {call.direction === "inbound" ? (
                          <PhoneIncoming size={16} />
                        ) : (
                          <PhoneOutgoing size={16} />
                        )}
                        {call.direction === "inbound" ? "Incoming" : "Outgoing"}
                      </span>
                    </div>
                    <div>
                      <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Status</label>
                      <span className="capitalize inline-flex items-center gap-2 px-3 py-1 bg-gray-50 text-gray-600 dark:text-gray-300 dark:bg-gray-900/30 rounded-full text-sm">
                        {call.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Duration & Timing Section */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-gray-500 dark:text-gray-300" />
                <h3 className="text-lg text-gray-500 dark:text-gray-300 font-semibold">Duration & Timing</h3>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-500 p-6">
                <div className="grid grid-cols-3 gap-8">
                  <div>
                    <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Duration</label>
                    <p className="text-gray-700 dark:text-gray-200">
                      {`${Math.floor(call.duration / 60)}:${(call.duration % 60)
                        .toString()
                        .padStart(2, "0")}`}
                    </p>
                  </div>
                  <div>
                    <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Start Time</label>
                    <p className="text-gray-700 dark:text-gray-200">{call.startTime ? moment(call.startTime).local().format("DD/MM/YYYY h:mm A") : ''}</p>
                  </div>
                  <div>
                    <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">End Time</label>
                    <p className="text-gray-700 dark:text-gray-200">{call.endtime ? moment(call.endtime).local().format("DD/MM/YYYY h:mm A") : ''}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recording Section */}
            {call?.recordingUrl && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Play className="w-5 h-5 text-gray-500 dark:text-gray-300" />
                  <h3 className="text-lg text-gray-500 dark:text-gray-300 font-semibold">Call Recording</h3>
                </div>
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-500 p-6">
                  <audio controls className="w-full">
                    <source src={call?.recordingUrl} type="audio/mpeg" />
                    Your browser does not support the audio element.
                  </audio>
                </div>
              </div>
            )}

            {/* Tags Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tags className="w-5 h-5 text-gray-500 dark:text-gray-300" />
                  <h3 className="text-lg text-gray-500 dark:text-gray-300 font-semibold">Tags</h3>
                </div>
                <button
                  onClick={() => setShowAddTag(!showAddTag)}
                  className="flex items-center gap-1 text-primary-600 hover:text-primary-700"
                >
                  {showAddTag ? (
                    <X size={16} />
                  ) : (
                    <Plus size={16} />
                  )}
                  {showAddTag ? "Cancel" : "Add Tag"}
                </button>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-500 p-6">
                {showAddTag ? (
                  <div className="space-y-4">
                    {/* Custom tag input */}
                    <div className="flex items-center gap-2 mb-4">
                      <input
                        ref={tagInputRef}
                        type="text"
                        value={customTag}
                        onChange={(e) => setCustomTag(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Add a custom tag..."
                        className={`flex-1 px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 ${isSubmittingTag ? 'opacity-70 cursor-not-allowed' : ''}`}
                        disabled={isSubmittingTag}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddCustomTag();
                        }}
                        disabled={isSubmittingTag || !customTag.trim()}
                        className={`p-2 rounded-full ${isSubmittingTag || !customTag.trim()
                          ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                          : 'bg-primary-100 text-primary-600 hover:bg-primary-200'
                          }`}
                      >
                        <Plus size={20} />
                      </button>
                    </div>

                    {/* Tags container */}
                    <div className="relative tags-container">
                      <div
                        className={`w-full border border-gray-200 dark:border-gray-500 rounded-lg p-2 bg-white dark:bg-gray-900 flex flex-wrap gap-2 min-h-10 ${isSubmittingTag ? 'opacity-70 cursor-not-allowed' : 'cursor-text'}`}
                        onClick={() => !isSubmittingTag && setIsTagDropdownOpen(!isTagDropdownOpen)}
                      >
                        {call.tags && call.tags.map((tag: string, index: number) => (
                          <span
                            key={index}
                            className="flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-600 rounded-md text-xs"
                          >
                            {tag}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (isSubmittingTag) return;

                                const newTags = call.tags.filter(
                                  (t: string) => t !== tag
                                );
                                updateCallTags(newTags);
                              }}
                              className={`ml-1 ${isSubmittingTag ? 'text-gray-400 cursor-not-allowed' : 'hover:text-primary-800'}`}
                              disabled={isSubmittingTag}
                            >
                              x
                            </button>
                          </span>
                        ))}
                      </div>
                      {isTagDropdownOpen && (
                        <div className="absolute top-full left-0 w-full mt-1 border border-gray-200 dark:border-gray-500 rounded-lg bg-white dark:bg-gray-900 shadow-lg z-10">
                          {tagOptions
                            .filter((tag) => !call.tags || !call.tags.includes(tag))
                            .map((tag) => (
                              <div
                                key={tag}
                                className={`px-4 py-1 text-sm rounded-md ${isSubmittingTag ? 'text-gray-400 cursor-not-allowed' : 'hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer'}`}
                                onClick={() => {
                                  if (isSubmittingTag) return;

                                  const newTags = [...(call.tags || []), tag];
                                  updateCallTags(newTags);
                                  setIsTagDropdownOpen(false);
                                }}
                              >
                                {tag}
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {call.tags && call.tags.length > 0 ? (
                      call.tags.map((tag: string, index: number) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400 rounded-full text-sm"
                        >
                          {tag}
                        </span>
                      ))
                    ) : (
                      <p className="text-gray-500 dark:text-gray-300">No tags added yet</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Notes Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StickyNote className="w-5 h-5 text-gray-500 dark:text-gray-300" />
                  <h3 className="text-lg text-gray-500 dark:text-gray-300 font-semibold">Notes</h3>
                </div>
                <button
                  onClick={() => setShowAddNote(!showAddNote)}
                  className="flex items-center gap-1 text-primary-600 hover:text-primary-700"
                >
                  {showAddNote ? (
                    <X size={16} />
                  ) : (
                    <Plus size={16} />
                  )}
                  {showAddNote ? "Cancel" : "Add Note"}
                </button>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-500 p-6">
                {showAddNote ? (
                  <div className="space-y-4">
                    <textarea
                      placeholder="Your notes"
                      rows={4}
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      className={`w-full bg-transparent border border-gray-200 dark:border-gray-600 rounded-lg p-3 mb-4 text-gray-700 dark:text-gray-200 placeholder-gray-500 resize-none focus:ring-2 focus:ring-primary-500 ${isSubmittingNote ? 'opacity-70 cursor-not-allowed' : ''}`}
                      disabled={isSubmittingNote}
                    />
                    <div className="flex justify-between items-center gap-4">
                      <select
                        value={noteCategory}
                        onChange={(e) => setNoteCategory(e.target.value)}
                        className={`flex-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-2 text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-primary-500 ${isSubmittingNote ? 'opacity-70 cursor-not-allowed' : ''}`}
                        disabled={isSubmittingNote}
                      >
                        <option className='dark:bg-gray-800' value="">Select Category</option>
                        <option className='dark:bg-gray-800' value="Technical">Technical</option>
                        <option className='dark:bg-gray-800' value="Sales">Sales</option>
                        <option className='dark:bg-gray-800' value="Support">Support</option>
                        <option className='dark:bg-gray-800' value="Meeting">Meeting</option>
                      </select>
                      <button
                        onClick={addNoteToCall}
                        className="whitespace-nowrap px-6 py-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-50"
                        disabled={!noteContent || !noteCategory || isSubmittingNote}
                      >
                        Add Note
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {call.notes && call.notes.length > 0 ? (
                      call.notes.map((note: CallNote) => (
                        <div key={note.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <p className="text-gray-700 dark:text-gray-200 mb-2">{note.content}</p>
                          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-300">
                            <span>Added by: {call?.createdBy == call?.userId && call?.direction == 'inbound' ? call?.to :
                              call?.createdBy !== call?.userId && call?.direction == 'inbound' ? call?.from : call?.to}</span>
                            <span>{moment(note.createdAt).local().format("DD/MM/YYYY h:mm A")}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 dark:text-gray-300">No notes added yet</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Additional Details Section */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gray-500 dark:text-gray-300" />
                <h3 className="text-lg text-gray-500 dark:text-gray-300 font-semibold">Additional Details</h3>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-500 p-6">
                <div className="grid grid-cols-3 gap-8">
                  <div>
                    <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Call ID</label>
                    <p className="text-gray-700 dark:text-gray-200">{call.id}</p>
                  </div>
                  <div>
                    <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Created At</label>
                    <p className="text-gray-700 dark:text-gray-200">{call.createdAt ? moment(call.createdAt).local().format("DD/MM/YYYY h:mm A") : ''}</p>
                  </div>
                  <div>
                    <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Last Updated</label>
                    <p className="text-gray-700 dark:text-gray-200">{call.updatedAt ? moment(call.updatedAt).local().format("DD/MM/YYYY h:mm A") : ''}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : <NoDataMsg />}</>}
    </div>
  );
}

export default CallDetails;
