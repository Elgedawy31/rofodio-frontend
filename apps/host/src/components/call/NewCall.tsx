import { Phone } from 'lucide-react'
import { UseCall } from "@/context/CallContext";


const NewCall = () => {
    const { setIsNewCallModalOpen } = UseCall()
    return (
        <div
            onClick={() => setIsNewCallModalOpen(true)}
            className={`flex items-center overflow-hidden cursor-pointer w-full min-w-6 justify-center sidebar-expanded:min-w-20 py-2.5 mb-1 rounded-full text-center bg-primary-500 text-white mx-auto hover:bg-primary-600 transition-colors`}
        >
            <Phone className={`lg:block`} />
            {/* <span
                className={`font-medium mx-auto text-sm lg:text-md lg:hidden sidebar-expanded:block `}
            >
                New Call
            </span> */}
        </div>
    )
}

export default NewCall
