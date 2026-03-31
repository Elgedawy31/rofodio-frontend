import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import UniTextInput from "@rofodio/ui/uni-text-input"
import UniIconInput from "@rofodio/ui/uni-icon-input";
import UniColorInput from "@rofodio/ui/uni-color-input";
import { Card, CardBody, CardHeader, Divider, Button } from "@heroui/react";
import { Icon } from '@/utils/iconUtils';

// Define the form schema with Zod
const formSchema = z.object({
  // Text inputs
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),

  // Select inputs
  country: z.string().min(1, 'Please select a country'),
  interests: z.array(z.string()).min(1, 'Select at least one interest'),

  // Textarea
  bio: z.string().max(500, 'Bio must not exceed 500 characters'),

  // Icon input
  menuIcon: z.string().min(1, 'Please select an icon'),
  buttonIcon: z.string().min(1, 'Please select an icon'),

  // Color inputs
  primaryColor: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Invalid hex color'),
  accentColor: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Invalid hex color'),
});

type FormData = z.infer<typeof formSchema>;

function InputsUsage() {
  // Initialize react-hook-form with zod resolver
  const {
    handleSubmit,
    register,
    formState: { errors },
    watch,
    setValue,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      country: '',
      interests: [],
      bio: '',
      menuIcon: '',
      buttonIcon: '',
      primaryColor: '#000000',
      accentColor: '#4A90E2',
    },
  });

  // Example options for select inputs
  const countryOptions = [
    { value: 'us', label: 'United States' },
    { value: 'uk', label: 'United Kingdom' },
    { value: 'ca', label: 'Canada' },
    { value: 'au', label: 'Australia' },
  ];

  const interestOptions = [
    { value: 'tech', label: 'Technology' },
    { value: 'sports', label: 'Sports' },
    { value: 'music', label: 'Music' },
    { value: 'art', label: 'Art' },
    { value: 'travel', label: 'Travel' },
  ];

  // Form submission handler
  const onSubmit = (data: FormData) => {
    // console.log('Form submitted:', data);
  };

  // Handle select changes with proper typing
  const handleSelectChange = (name: keyof FormData, value: string | string[]) => {
    if (name === 'interests') {
      // For multiple select, ensure value is always an array
      setValue(name, Array.isArray(value) ? value : [value]);
    } else {
      // For single select, ensure value is always a string
      setValue(name, Array.isArray(value) ? value[0] : value);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Text Inputs */}
        <Card>
          <CardHeader className="font-bold">Text Inputs</CardHeader>
          <Divider />
          <CardBody className="space-y-4">
            <UniTextInput
              type="text"
              label="Username"
              placeholder="Enter username"
              {...register('username')}
              isInvalid={!!errors.username}
              errorMessage={errors.username?.message}
            />

            <UniTextInput
              type="email"
              label="Email"
              placeholder="Enter email"
              {...register('email')}
              isInvalid={!!errors.email}
              errorMessage={errors.email?.message}
            />

            <UniTextInput
              type="password"
              label="Password"
              placeholder="Enter password"
              {...register('password')}
              isInvalid={!!errors.password}
              errorMessage={errors.password?.message}
            />
          </CardBody>
        </Card>

        {/* Select Inputs */}
        <Card>
          <CardHeader className="font-bold">Select Inputs</CardHeader>
          <Divider />
          <CardBody className="space-y-4">
            <UniTextInput
              type="select"
              label="Country"
              placeholder="Select country"
              options={countryOptions}
              {...register('country')}
              isInvalid={!!errors.country}
              errorMessage={errors.country?.message}
              value={watch('country')}
              onChange={(e) => handleSelectChange('country', e.target.value)}
            />

            <UniTextInput
              type="select"
              label="Interests"
              placeholder="Select interests"
              options={interestOptions}
              multiple
              {...register('interests')}
              isInvalid={!!errors.interests}
              errorMessage={errors.interests?.message}
              value={watch('interests')}
              onChange={(e) => handleSelectChange('interests', e.target.value)}
            />
          </CardBody>
        </Card>

        {/* Icon Inputs */}
        <Card>
          <CardHeader className="font-bold">Icon Inputs</CardHeader>
          <Divider />
          <CardBody className="space-y-4">
            <UniIconInput
              label="Menu Icon"
              {...register('menuIcon')}
              isInvalid={!!errors.menuIcon}
              errorMessage={errors.menuIcon?.message}
              value={watch('menuIcon')}
              onChange={(e) => setValue('menuIcon', e.target.value)}
            />
            {/* Show selected menu icon */}
            {watch('menuIcon') && (
              <div className="flex items-center gap-2">
                <span>Selected Menu Icon:</span>
                <Icon name={watch('menuIcon')} className="h-5 w-5" />
              </div>
            )}

            <UniIconInput
              label="Button Icon"
              {...register('buttonIcon')}
              isInvalid={!!errors.buttonIcon}
              errorMessage={errors.buttonIcon?.message}
              value={watch('buttonIcon')}
              onChange={(e) => setValue('buttonIcon', e.target.value)}
            />
            {/* Show selected button icon */}
            {watch('buttonIcon') && (
              <div className="flex items-center gap-2">
                <span>Selected Button Icon:</span>
                <Icon name={watch('buttonIcon')} className="h-5 w-5" />
              </div>
            )}
          </CardBody>
        </Card>

        {/* Color Inputs */}
        <Card>
          <CardHeader className="font-bold">Color Inputs</CardHeader>
          <Divider />
          <CardBody className="space-y-4">
            <UniColorInput
              label="Primary Color"
              {...register('primaryColor')}
              isInvalid={!!errors.primaryColor}
              errorMessage={errors.primaryColor?.message}
              value={watch('primaryColor')}
              onChange={(e) => setValue('primaryColor', e.target.value)}
            />

            <UniColorInput
              label="Accent Color"
              {...register('accentColor')}
              isInvalid={!!errors.accentColor}
              errorMessage={errors.accentColor?.message}
              value={watch('accentColor')}
              onChange={(e) => setValue('accentColor', e.target.value)}
            />
          </CardBody>
        </Card>

        {/* Textarea */}
        <Card>
          <CardHeader className="font-bold">Textarea</CardHeader>
          <Divider />
          <CardBody>
            <UniTextInput
              type="textarea"
              label="Bio"
              placeholder="Tell us about yourself"
              {...register('bio')}
              isInvalid={!!errors.bio}
              errorMessage={errors.bio?.message}
              minRows={3}
              maxRows={5}
            />
          </CardBody>
        </Card>

        {/* Submit Button */}
        <Button
          type="submit"
          color="primary"
          className="w-full"
          startContent={watch('buttonIcon') && <Icon name={watch('buttonIcon')} />}
        >
          Submit Form
        </Button>
      </form>

      {/* Form Data Preview */}
      <Card>
        <CardHeader className="font-bold">Form Data Preview</CardHeader>
        <Divider />
        <CardBody>
          <pre className="text-sm whitespace-pre-wrap">
            {JSON.stringify(watch(), null, 2)}
          </pre>
        </CardBody>
      </Card>
    </div>
  );
}

export default InputsUsage;
