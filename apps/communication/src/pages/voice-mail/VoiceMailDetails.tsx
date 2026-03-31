import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Voicemail, Calendar, Play, Pause, Download, User, Phone } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { getAuthHeaders } from "@rofodio/utils/utils";
import moment from "moment";
import showToast from "@rofodio/utils/show-toast";
import NoDataMsg from "@rofodio/ui/no-data";
import LoadingSpinner from '@rofodio/ui/loading-spinner';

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

function VoiceMailDetails() {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceMail, setVoiceMail] = useState<VoiceMailMessage | null>(null);
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const audioRef = useRef<HTMLAudioElement>(null);
  const fetchVoiceMail = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/phone/mail/inbox/${id}`,
        getAuthHeaders()
      );
      setVoiceMail(response.data);
    } catch (err) {
      showToast("Failed to fetch voice mail details", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVoiceMail();
  }, [id]);

  const fetchRecording = async () => {
    if (voiceMail?.recordingUrl) {
      setIsLoadingAudio(true);
      try {
        const audioResponse = await axios.get(voiceMail.recordingUrl, {
          ...getAuthHeaders(),
          responseType: 'blob'
        });
        const url = URL.createObjectURL(audioResponse.data);
        setAudioUrl(url);
      } catch (err) {
        showToast("Failed to fetch recording", "error");
      } finally {
        setIsLoadingAudio(false);
      }
    }
  };

  useEffect(() => {
    fetchRecording();
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [voiceMail]);

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleDownload = async () => {
    if (!voiceMail?.recordingUrl) return;

    try {
      const response = await axios.get(voiceMail.recordingUrl, {
        ...getAuthHeaders(),
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `voicemail-${voiceMail.caller}-${voiceMail.id}.mp3`);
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
    <div className="p-6 bg-mainBg dark:bg-gray-900 min-h-screen">
      <PageHeader>
        <div className="flex items-center gap-2">
          <Voicemail className="text-gray-600 dark:text-gray-300" size={24} />
          <h2 className="text-lg font-medium dark:text-white">Voice Mail Details</h2>
        </div>
      </PageHeader>

      {loading ? <LoadingSpinner /> : (
        <>
          {voiceMail ? (
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow space-y-8">
              {/* Voice Mail Information Section */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Voicemail className="w-5 h-5 text-gray-500 dark:text-gray-300" />
                  <h3 className="text-lg text-gray-500 dark:text-gray-300 font-semibold">Voice Mail Information</h3>
                </div>
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-500 p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4 min-w-0">
                      <div>
                        <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">From</label>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-gray-700 dark:text-gray-200 font-medium truncate">
                              {voiceMail.caller}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Duration</label>
                        <p className="text-gray-700 dark:text-gray-200">
                          {Math.floor(parseInt(voiceMail.duration) / 60)}:{(parseInt(voiceMail.duration) % 60)
                            .toString()
                            .padStart(2, "0")}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Cost</label>
                        <p className="text-gray-700 dark:text-gray-200">
                          ${Math.abs(parseFloat(voiceMail.price)).toFixed(4)}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Twilio SID</label>
                        <p className="text-gray-700 dark:text-gray-200 text-sm font-mono truncate">
                          {voiceMail.sid}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recording Section */}
              {(audioUrl || isLoadingAudio) && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Play className="w-5 h-5 text-gray-500 dark:text-gray-300" />
                    <h3 className="text-lg text-gray-500 dark:text-gray-300 font-semibold">Voice Mail Recording</h3>
                  </div>
                  <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-500 p-6">
                    {isLoadingAudio ? (
                      <div className="flex items-center justify-center py-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <audio
                          ref={audioRef}
                          controls
                          className="w-full"
                          onPlay={() => setIsPlaying(true)}
                          onPause={() => setIsPlaying(false)}
                          onEnded={() => setIsPlaying(false)}
                        >
                          {audioUrl && <source src={audioUrl} type="audio/mpeg" />}
                          Your browser does not support the audio element.
                        </audio>
                        <div className="flex gap-2">
                          <button
                            onClick={handlePlayPause}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                          >
                            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                            {isPlaying ? "Pause" : "Play"}
                          </button>
                          <button
                            onClick={handleDownload}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                          >
                            <Download size={16} />
                            Download
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Additional Details Section */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-gray-500 dark:text-gray-300" />
                  <h3 className="text-lg text-gray-500 dark:text-gray-300 font-semibold">Additional Details</h3>
                </div>
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-500 p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="min-w-0">
                      <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Voice Mail ID</label>
                      <p className="text-gray-700 dark:text-gray-200 text-sm font-mono truncate">{voiceMail.id}</p>
                    </div>
                    <div className="min-w-0">
                      <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Received At</label>
                      <p className="text-gray-700 dark:text-gray-200">
                        {moment(voiceMail.startTime).local().format("DD/MM/YYYY h:mm A")}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <label className="block text-gray-500 dark:text-gray-300 font-medium mb-1">Workspace</label>
                      <p className="text-gray-700 dark:text-gray-200 text-sm font-mono truncate">{voiceMail.workspace}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : <NoDataMsg />}
        </>
      )}
    </div>
  );
}

export default VoiceMailDetails;
