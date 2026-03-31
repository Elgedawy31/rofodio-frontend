import { X } from 'lucide-react';
import { UseCall } from '../../context/CallContext';

interface BackdropClickEvent {
  target: EventTarget;
  currentTarget: EventTarget;
}

const IncomingCallsModal = () => {

  const {
    answerCall,
    rejectCall,
    incomingCall,
    setShowIncomingCall,
    showIncomingCall,
  } = UseCall()

  const handleBackdropClick = (e: BackdropClickEvent): void => {
    // if (e.target === e.currentTarget) {
    //   setShowIncomingCall(false)
    // }
  };

console.log('incomingCall from incomingcalllmodal', incomingCall)

  if (!incomingCall || !showIncomingCall) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-sm shadow-xl">
        {/* Header */}
        <div className="flex justify-between items-center p-4">
          <h2 className="text-lg font-medium">Incoming Call</h2>
          {/* <div className="flex items-center gap-2 text-gray-500">
            <button
              onClick={() => setShowIncomingCall(false)}
              className="hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-100"
            >
              <X size={20} />
            </button>
          </div> */}
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-teal-100 flex items-center justify-center">
              <img
                src="/avatar.png"
                alt="Caller"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">{incomingCall?.parameters?.From || 'Unknown'}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-4">
          <button
            onClick={rejectCall}
            className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Decline
          </button>
          <button
            onClick={answerCall}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
};

export default IncomingCallsModal;
