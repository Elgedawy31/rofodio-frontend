import { Card, CardBody, Select, SelectItem, Input, Button } from '@heroui/react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

// Zod schema for general form
const generalSchema = z.object({
  displayLanguage: z.string().min(1, 'Display Language is required'),
  preferredLanguage: z.string().min(1, 'Preferred Language is required'),
  translation: z.string().min(1, 'Translation is required'),
  timeZone: z.string().min(1, 'Time Zone is required'),
  timeFormat: z.string().min(1, 'Time Format is required'),
  emailNotifications: z.string().min(1, 'E-mail notifications is required'),
  skipPassword: z.string().min(1, 'Skip Password is required'),
  passkey: z.string().min(1, 'Passkey is required'),
  twoStep: z.string().min(1, '2-Step Verification is required'),
});

type GeneralForm = z.infer<typeof generalSchema>;

export const GeneralTab = () => {
  const {
    setValue,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<GeneralForm>({
    resolver: zodResolver(generalSchema),
    defaultValues: {
      displayLanguage: 'en-uk',
      preferredLanguage: 'en-uk',
      translation: 'ar',
      timeZone: 'cairo',
      timeFormat: '12',
      emailNotifications: 'on',
      skipPassword: 'off',
      passkey: '1',
      twoStep: 'off',
    },
  });

  // Watch values for controlled Selects
  const values = watch();

  const onSubmit = (data: GeneralForm) => {
    // Handle form submission
    console.log(data);
  };

  return (
    <div className=" space-y-6">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6 mt-6">
          <h2 className="text-2xl font-semibold">Language</h2>
          {/* Language */}
          <Card className="p-1 dark:bg-gray-800/50">
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  variant="bordered"
                  className="font-semibold text-base "
                  label="Display Language"
                  labelPlacement="outside"
                  selectedKeys={[values.displayLanguage]}
                  onSelectionChange={keys => setValue('displayLanguage', Array.from(keys)[0] as string)}
                  isInvalid={!!errors.displayLanguage}
                  errorMessage={errors.displayLanguage?.message}>
                  <SelectItem className="font-semibold text-base" key="en-uk">
                    English (United Kingdom)
                  </SelectItem>
                  <SelectItem className="font-semibold text-base" key="ar">
                    Arabic
                  </SelectItem>
                </Select>
                <Select
                  variant="bordered"
                  className="font-semibold text-base"
                  label="Preferred Language"
                  labelPlacement="outside"
                  selectedKeys={[values.preferredLanguage]}
                  onSelectionChange={keys => setValue('preferredLanguage', Array.from(keys)[0] as string)}
                  isInvalid={!!errors.preferredLanguage}
                  errorMessage={errors.preferredLanguage?.message}>
                  <SelectItem className="font-semibold text-base" key="en-uk">
                    English (United Kingdom)
                  </SelectItem>
                  <SelectItem className="font-semibold text-base" key="fr">
                    French
                  </SelectItem>
                </Select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  variant="bordered"
                  className="font-semibold text-base"
                  label="Translation"
                  labelPlacement="outside"
                  selectedKeys={[values.translation]}
                  onSelectionChange={keys => setValue('translation', Array.from(keys)[0] as string)}
                  isInvalid={!!errors.translation}
                  errorMessage={errors.translation?.message}>
                  <SelectItem className="font-semibold text-base" key="ar">
                    Arabic
                  </SelectItem>
                  <SelectItem className="font-semibold text-base" key="en">
                    English
                  </SelectItem>
                </Select>
              </div>
            </CardBody>
          </Card>
          <h2 className="text-2xl font-semibold">Time Zone</h2>
          {/* Time Zone */}
          <Card className="p-1 dark:bg-gray-800/50">
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  variant="bordered"
                  className="font-semibold text-base"
                  label="Time Zone"
                  labelPlacement="outside"
                  selectedKeys={[values.timeZone]}
                  onSelectionChange={keys => setValue('timeZone', Array.from(keys)[0] as string)}
                  isInvalid={!!errors.timeZone}
                  errorMessage={errors.timeZone?.message}>
                  <SelectItem className="font-semibold text-base" key="cairo">
                    Cairo
                  </SelectItem>
                  <SelectItem className="font-semibold text-base" key="gmt">
                    GMT
                  </SelectItem>
                </Select>
                <Select
                  variant="bordered"
                  className="font-semibold text-base"
                  label="Time Format"
                  labelPlacement="outside"
                  selectedKeys={[values.timeFormat]}
                  onSelectionChange={keys => setValue('timeFormat', Array.from(keys)[0] as string)}
                  isInvalid={!!errors.timeFormat}
                  errorMessage={errors.timeFormat?.message}>
                  <SelectItem className="font-semibold text-base" key="12">
                    12:00
                  </SelectItem>
                  <SelectItem className="font-semibold text-base" key="24">
                    24:00
                  </SelectItem>
                </Select>
              </div>
            </CardBody>
          </Card>
          <h2 className="text-2xl font-semibold">Notifications</h2>
          {/* Notifications */}
          <Card className="p-1 dark:bg-gray-800/50">
            <CardBody className="space-y-4">
              <div className="max-w-sm">
                <Select
                  variant="bordered"
                  className="font-semibold text-base"
                  label="E-mail notifications"
                  labelPlacement="outside"
                  selectedKeys={[values.emailNotifications]}
                  onSelectionChange={keys => setValue('emailNotifications', Array.from(keys)[0] as string)}
                  isInvalid={!!errors.emailNotifications}
                  errorMessage={errors.emailNotifications?.message}>
                  <SelectItem className="font-semibold text-base" key="on">
                    ON
                  </SelectItem>
                  <SelectItem className="font-semibold text-base" key="off">
                    OFF
                  </SelectItem>
                </Select>
              </div>
            </CardBody>
          </Card>
          <h2 className="text-2xl font-semibold">Password</h2>
          {/* Password */}
          <Card className="p-1 dark:bg-gray-800/50">
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  variant="bordered"
                  className="font-semibold text-base"
                  label="Password Last Update"
                  labelPlacement="outside"
                  defaultValue="1 Year Ago"
                  readOnly
                />
                <Select
                  variant="bordered"
                  className="font-semibold text-base"
                  label="Skip Password When Possible"
                  labelPlacement="outside"
                  selectedKeys={[values.skipPassword]}
                  onSelectionChange={keys => setValue('skipPassword', Array.from(keys)[0] as string)}
                  isInvalid={!!errors.skipPassword}
                  errorMessage={errors.skipPassword?.message}>
                  <SelectItem className="font-semibold text-base" key="on">
                    ON
                  </SelectItem>
                  <SelectItem className="font-semibold text-base" key="off">
                    OFF
                  </SelectItem>
                </Select>
                <Select
                  variant="bordered"
                  className="font-semibold text-base "
                  label="Passkey"
                  labelPlacement="outside"
                  selectedKeys={[values.passkey]}
                  onSelectionChange={keys => setValue('passkey', Array.from(keys)[0] as string)}
                  isInvalid={!!errors.passkey}
                  errorMessage={errors.passkey?.message}>
                  <SelectItem className="font-semibold text-base" key="1">
                    1 passkey
                  </SelectItem>
                  <SelectItem className="font-semibold text-base" key="2">
                    2 passkeys
                  </SelectItem>
                </Select>
                <Select
                  variant="bordered"
                  className="font-semibold text-base"
                  label="2-Step Verification"
                  labelPlacement="outside"
                  selectedKeys={[values.twoStep]}
                  onSelectionChange={keys => setValue('twoStep', Array.from(keys)[0] as string)}
                  isInvalid={!!errors.twoStep}
                  errorMessage={errors.twoStep?.message}>
                  <SelectItem className="font-semibold text-base" key="on">
                    ON
                  </SelectItem>
                  <SelectItem className="font-semibold text-base " key="off">
                    OFF
                  </SelectItem>
                </Select>
              </div>
            </CardBody>
          </Card>
          <div className="mt-6">
            <Button variant="bordered" className="" type="submit">
              Save General
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
