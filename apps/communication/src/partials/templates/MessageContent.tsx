import { ArrowUp01, CalendarClock, Captions, IdCard } from "lucide-react";
import { TemplateResponse } from "../../lib/Sms";

interface MessageContentProps {
    message: TemplateResponse
}
const MessageContent: React.FC<MessageContentProps> = ({ message }) => {

    function formatDateString(dateString: string) {
        const date = new Date(dateString);
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        const day = date.getUTCDate();
        const month = months[date.getUTCMonth()];
        const year = date.getUTCFullYear();

        let hours = date.getUTCHours();
        const minutes = date.getUTCMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'pm' : 'am';
        hours = hours % 12 || 12; // Convert to 12-hour format

        return `${day} ${month} ${year}, At ${hours}:${minutes} ${ampm}`;
    }

    return (
        <div className="space-y-4">
            <h3 className="font-medium dark:text-white leading-relaxed">
                {message.messageBody}
            </h3>

            <div className="space-y-3 border-t dark:border-t-gray-500  pt-2">
                <div className="flex items-center gap-2 text-primary-500 dark:text-primary-400">
                    <Captions size={20} />
                    <span className="text-sm text-gray-400 dark:text-gray-300">{message.title}</span>
                </div>

                <div className="flex items-center gap-2 text-primary-300 dark:text-primary-400">
                    <CalendarClock size={20} />
                    <div>
                        <p className="text-sm text-gray-400 dark:text-gray-300">Last Edit {formatDateString(message.updatedAt)}

                        </p>
                        <p className="text-sm text-gray-400 dark:text-gray-300">By {`${message.createdBy.name}`}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-primary-500 dark:text-primary-400">
                    <ArrowUp01 size={20} />
                    <span className="text-sm text-gray-400 dark:text-gray-300">Number of usage: {message.usageCount}</span>
                </div>
            </div>
        </div>
    );
};

export default MessageContent