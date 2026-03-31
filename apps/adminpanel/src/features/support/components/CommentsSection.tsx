import { Card, CardHeader, CardBody, Button, Avatar, Chip } from '@heroui/react';
import { MediaAttachment } from './MediaAttachment';
import type { SupportTicket } from '../types/tickets';
import { getScopeColor, getScopeLabel } from '../utils/supportUtils';

interface CommentsSectionProps {
  ticket: SupportTicket;
  onAddComment: () => void;
}

export const CommentsSection = ({ ticket, onAddComment }: CommentsSectionProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card className="bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700">
      <CardHeader className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Ticket Comment</h2>
        <Button
          color="secondary"
          variant="solid"
          size="md"
          radius="lg"
          className="bg-primary-600 hover:bg-primary-700 text-white font-medium"
          onPress={onAddComment}>
          Add Comment
        </Button>
      </CardHeader>
      <CardBody>
        <div className="space-y-6">
          {ticket.comments && ticket.comments.length > 0 ? (
            ticket.comments.map((comment, index) => (
              <div
                key={comment._id}
                className={`${index !== ticket.comments.length - 1 ? 'border-b border-gray-200 dark:border-gray-700 pb-6' : ''}`}>
                <div className="flex gap-4 mb-4">
                  <Avatar isBordered radius="full" size="md" src={comment.user?.avatar} />
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">{comment.user?.email || 'Unknown User'}</h4>
                        <Chip size="sm" variant="flat" color={getScopeColor(comment.scope)} className="text-xs font-medium">
                          {getScopeLabel(comment.scope)}
                        </Chip>
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">{formatDate(comment.createdAt)}</span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-3">{comment.comment}</p>

                    {/* Media Attachments */}
                    <MediaAttachment media={comment.media || []} />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">No comments yet. Be the first to add a comment!</p>
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
};
