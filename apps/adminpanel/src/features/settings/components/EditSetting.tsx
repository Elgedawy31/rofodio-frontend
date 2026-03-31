import { useRef, useState } from 'react';
import { Button, Card, CardBody, Input, Image } from '@heroui/react';
import type { FC, ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

interface EditSettingProps {
  onCancel: () => void;
}

// Zod schema for the form
const companySchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  industry: z.string().min(1, 'Industry is required'),
  headquarters: z.string().min(1, 'Headquarters is required'),
  year: z.string().min(1, 'Year of creation is required'),
  website: z.string().url('Website must be a valid URL'),
  phone: z.string().min(1, 'Phone number is required'),
});

type CompanyForm = z.infer<typeof companySchema>;

export const EditSetting: FC<EditSettingProps> = ({ onCancel }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState('https://heroui.com/images/fruit-1.jpeg');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompanyForm>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      companyName: 'Company name',
      industry: 'IT System custom software development',
      headquarters: 'Alabama, USA',
      year: '2022',
      website: 'https://devgloballlc.com',
      phone: '+1 334 209 4990',
    },
  });

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImageUrl(url);
    }
  };

  const onSubmit = (data: CompanyForm) => {
    // Handle save logic here
    console.log(data);
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Company Information</h1>
      <Card className="p-1 dark:bg-gray-800/50">
        <CardBody className="flex space-y-4">
          <div className=" flex  ">
            <Image
              isZoomed
              alt="Company Logo"
              src={imageUrl}
              width={100}
              height={100}
              radius="full"
              className="cursor-pointer"
              onClick={handleImageClick}
            />
            <input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleImageChange} />
          </div>
        </CardBody>
      </Card>
      <Card className="p-1 dark:bg-gray-800/50">
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              {...register('companyName')}
              variant="bordered"
              className="font-semibold text-base"
              label="Company name"
              labelPlacement="outside"
              isInvalid={!!errors.companyName}
              errorMessage={errors.companyName?.message}
            />
            <Input
              {...register('industry')}
              variant="bordered"
              className="font-semibold text-base"
              label="Industry"
              labelPlacement="outside"
              isInvalid={!!errors.industry}
              errorMessage={errors.industry?.message}
            />
            <Input
              {...register('headquarters')}
              variant="bordered"
              className="font-semibold text-base"
              label="Headquarters"
              labelPlacement="outside"
              isInvalid={!!errors.headquarters}
              errorMessage={errors.headquarters?.message}
            />
            <Input
              {...register('year')}
              variant="bordered"
              className="font-semibold text-base"
              label="Year of creation"
              labelPlacement="outside"
              isInvalid={!!errors.year}
              errorMessage={errors.year?.message}
            />
            <Input
              {...register('website')}
              variant="bordered"
              className="font-semibold text-base"
              label="Website"
              labelPlacement="outside"
              isInvalid={!!errors.website}
              errorMessage={errors.website?.message}
            />
            <Input
              {...register('phone')}
              variant="bordered"
              className="font-semibold text-base"
              label="Phone Number"
              labelPlacement="outside"
              isInvalid={!!errors.phone}
              errorMessage={errors.phone?.message}
            />
          </div>
          <div className="flex justify-between items-center mt-6">
            <Button variant="bordered" type="submit">
              Save
            </Button>
            <Button variant="bordered" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </CardBody>
      </Card>
    </form>
  );
};
