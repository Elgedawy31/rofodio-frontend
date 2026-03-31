import React, { useEffect, useState } from "react";
import { Voicemail, Play, Pause, Download } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import Table from "../../components/Table";
import SystemPagination from "@rofodio/ui/system-pagination";
import { getAuthHeaders } from "@rofodio/utils/utils";
import moment from "moment";
import showToast from "@rofodio/utils/show-toast";
import axios from "axios";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import NoDataMsg from "@rofodio/ui/no-data";

interface VoiceMailMessage {
  id: string;
  workspace: string;
  user: string;
  caller: string;
  startTime: string;
  duration: string;
  price: string;
  sid: string;
  recordingUrl: string;
  __v: number;
}

interface VoiceMailResponse {
  meta: {
    count: number;
    pages: number;
    page: number;
    limit: number;
  };
  mails: VoiceMailMessage[];
}

function VoiceMail() {
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [audioElements, setAudioElements] = useState<{ [key: string]: HTMLAudioElement }>({});
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  const [voiceMailData, setVoiceMailData] = useState<VoiceMailResponse>({
    meta: {
      count: 0,
      pages: 0,
      page: 1,
      limit: 10,
    },
    mails: [],
  });
  const [error, setError] = useState<string | null>(null);

  const fetchVoiceMails = async (page = 1, limit = pageSize, includeMeta = false) => {
    setIsLoading(true);
    try {
      const url = `${import.meta.env.VITE_API_BASE_URL}/phone/mail/inbox?page=${page}&limit=${limit}&meta=${includeMeta}`;
      const response = await axios.get(url, getAuthHeaders());
      
      setVoiceMailData(response.data);
      setError(null);
    } catch (err: any) {
      showToast("Failed to fetch voice mails", "error");
      setError(err.response?.data?.message || "Failed to fetch voice mails");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVoiceMails(pageIndex, pageSize, isFirstLoad);
    if (isFirstLoad) {
      setIsFirstLoad(false);
    }
  }, [pageIndex]);

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPageIndex(1);
    fetchVoiceMails(1, newSize, false);
  };

  const handlePageChange = (newPage: number) => {
    setPageIndex(newPage);
  };

  const handlePlayAudio = async (voiceMailId: string, recordingUrl: string) => {
    try {
      // Stop any currently playing audio
      if (playingAudio && audioElements[playingAudio]) {
        audioElements[playingAudio].pause();
        audioElements[playingAudio].currentTime = 0;
      }

      // If clicking the same audio that's playing, just stop it
      if (playingAudio === voiceMailId) {
        setPlayingAudio(null);
        return;
      }

      // Create or get audio element
      let audio = audioElements[voiceMailId];
      if (!audio) {
        const audioResponse = await axios.get(recordingUrl, {
          ...getAuthHeaders(),
          responseType: 'blob'
        });
        const audioUrl = URL.createObjectURL(audioResponse.data);
        audio = new Audio(audioUrl);
        
        audio.onended = () => {
          setPlayingAudio(null);
        };

        setAudioElements(prev => ({
          ...prev,
          [voiceMailId]: audio
        }));
      }

      audio.play();
      setPlayingAudio(voiceMailId);
    } catch (error) {
      showToast("Failed to play voice mail", "error");
    }
  };

  const handlePauseAudio = (voiceMailId: string) => {
    if (audioElements[voiceMailId]) {
      audioElements[voiceMailId].pause();
      setPlayingAudio(null);
    }
  };

  const handleDownload = async (voiceMailId: string, recordingUrl: string, caller: string) => {
    try {
      const response = await axios.get(recordingUrl, {
        ...getAuthHeaders(),
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `voicemail-${caller}-${voiceMailId}.mp3`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      showToast("Voice mail downloaded successfully", "success");
    } catch (error) {
      showToast("Failed to download voice mail", "error");
    }
  };

  return (
    <main className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      <PageHeader>
        <div className="flex items-center gap-2 py-2.5">
          <Voicemail
            className="text-gray-600 dark:text-gray-300"
            size={26}
          />
          <h2 className="text-xl font-medium dark:text-white">Voice Mail Inbox</h2>
        </div>
      </PageHeader>

      <div className="w-full bg-white dark:bg-gray-800 p-6 border border-gray-200 dark:border-gray-600 rounded-3xl">
        {isLoading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center text-red-600 py-4">{error}</div>
        ) : voiceMailData.mails.length === 0 ? (
          <NoDataMsg />
        ) : (
          <>
            <Table
              data={voiceMailData.mails.map(mail => ({ ...mail, id: mail.id }))}
              showCheckbox={false}
              showActions={false}
              type="voicemail"
              columns={[
                {
                  key: "caller",
                  label: "From",
                  render: (item) => (
                    <div>
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {item.caller}
                      </span>
                    </div>
                  ),
                },
                {
                  key: "duration",
                  label: "Duration",
                  render: (item) => (
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {Math.floor(parseInt(item.duration) / 60)}:{(parseInt(item.duration) % 60)
                        .toString()
                        .padStart(2, "0")}
                    </span>
                  ),
                },
                {
                  key: "startTime",
                  label: "Received",
                  render: (item) => (
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {moment(item.startTime).local().format("DD/MM/YYYY h:mm A")}
                    </span>
                  ),
                },
                {
                  key: "price",
                  label: "Cost",
                  render: (item) => (
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      ${Math.abs(parseFloat(item.price)).toFixed(4)}
                    </span>
                  ),
                },
                {
                  key: "actions",
                  label: "Actions",
                  render: (item) => (
                    <div className="flex items-center gap-2">
                      {item.recordingUrl && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              playingAudio === item.id 
                                ? handlePauseAudio(item.id)
                                : handlePlayAudio(item.id, item.recordingUrl);
                            }}
                            className="p-1 text-blue-600 hover:text-blue-800 dark:text-blue-400"
                            title={playingAudio === item.id ? "Pause" : "Play"}
                          >
                            {playingAudio === item.id ? (
                              <Pause size={16} />
                            ) : (
                              <Play size={16} />
                            )}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(item.id, item.recordingUrl, item.caller);
                            }}
                            className="p-1 text-green-600 hover:text-green-800 dark:text-green-400"
                            title="Download"
                          >
                            <Download size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  ),
                },
              ]}
            />
            <SystemPagination
              currentPage={pageIndex}
              itemsPerPage={pageSize}
              setPageIndex={handlePageChange}
              setPageSize={handlePageSizeChange}
              totalItems={voiceMailData?. meta ? voiceMailData?.meta?.count : 0}
              totalPages={Math.ceil(voiceMailData?. meta ? voiceMailData?.meta?.pages : 0)}
            />
          </>
        )}
      </div>
    </main>
  );
}

export default VoiceMail;
