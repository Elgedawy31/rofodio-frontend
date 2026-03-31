import React from 'react'
import { Phone } from 'lucide-react'
import { UseCall } from 'host/call-context'

function MakeCallBtn({ number }: { number: string }) {
  const { initiateCall } = UseCall();

  return (
    <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors" onClick={() => initiateCall(number)}>
      <Phone className="w-6 h-6 text-primary-600 dark:text-primary-300" />
    </button>
  )
}

export default MakeCallBtn