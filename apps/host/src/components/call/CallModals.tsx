import { UseCall } from '@/context/CallContext'
import NewCallModal from './NewCallModal'
import IncomingCallsModal from './IncomingCallsModal'
import ActiveCallModal from './ActiveCallModal'
import ActiveCallWidget from './ActiveCallWidget'

const CallModals = () => {
  const { incomingCall,
    outgoingCall,
    isNewCallModalOpen,
    setIsNewCallModalOpen, } = UseCall()

  return (
    <>
      <NewCallModal
        isOpen={isNewCallModalOpen && !incomingCall && !outgoingCall}
        onClose={() => setIsNewCallModalOpen(false)}
      />
      <IncomingCallsModal />
      <ActiveCallModal />
      <ActiveCallWidget />
    </>
  )
}

export default CallModals
