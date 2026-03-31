import { Card, CardHeader, CardBody, Button, Input, Textarea } from '@heroui/react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const ticketSchema = z.object({
  ticketName: z.string().min(1, 'Comment Name is required'),
  description: z.string().min(1, 'Description is required'),
});

type CommentForm = z.infer<typeof ticketSchema>;

export const AddComment = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CommentForm>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      ticketName: '',
      description: '',
    },
  });

  const onSubmit = () => {
    // Handle ticket creation logic here
  };

  // For controlled Select

  return (
    <div className="p-6 space-y-6">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="bg-gray-50 dark:bg-gray-900/40 space-y-4 border border-gray-200 dark:border-gray-700 p-4">
          <CardHeader>
            <h1 className=" text-4xl font-semibold text-gray-900 dark:text-white pt-6"> Add Comment </h1>
          </CardHeader>
          <CardBody>
            <div className=" gap-4 flex flex-row justify-between items-center">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white ">Comment Details</h1>
              </div>
              <div className="flex flex-row gap-4">
                <Button variant="bordered" type="button">
                  Cancel
                </Button>
                <Button className="bg-[#14004A] dark:bg-slate-700 text-white border-[#14004A]" variant="bordered" type="submit">
                  Add
                </Button>
              </div>
            </div>
            {/* Parent Card wrapping all ticket cards */}
            <Card shadow="sm" className="bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700 mt-4 gap-4 ">
              <CardBody className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ">
                  <Input
                    {...register('ticketName')}
                    variant="bordered"
                    className="font-semibold text-base"
                    label="Comment Name"
                    placeholder="Comment Name"
                    labelPlacement="outside"
                    isInvalid={!!errors.ticketName}
                    errorMessage={errors.ticketName?.message}
                  />
                </div>
                <Textarea
                  {...register('description')}
                  className="w-full"
                  label="Comment Description"
                  labelPlacement="outside"
                  placeholder="Enter your description"
                  variant="bordered"
                  size="lg"
                  isInvalid={!!errors.description}
                  errorMessage={errors.description?.message}
                />
              </CardBody>
            </Card>
          </CardBody>
        </Card>
      </form>
    </div>
  );
};
