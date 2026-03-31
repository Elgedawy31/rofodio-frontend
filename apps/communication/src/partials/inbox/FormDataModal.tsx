import React, { useState } from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from '@heroui/react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { FormData, mainSchema } from '../../types/smsGuard.schema';
import { CheckCircle, Edit, Send } from 'lucide-react';
import BusinessInformationSection from './BusinessInformationSection';
import AuthorizedRepresentativeSection from './AuthorizedRepresentativeSection';
import BusinessAddressSection from './BusinessAddressSection';
import USMessagingProfileSection from './USMessagingProfileSection';
import axios, { AxiosError } from 'axios';
import { getAuthHeaders } from '@rofodio/utils/utils';
import showToast from '@rofodio/utils/show-toast';

interface FormDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: FormData;
  setIsSubmitted?: (isSubmitted: boolean) => void; // Optional prop to set submission state
}

const FormDataModal: React.FC<FormDataModalProps> = ({ isOpen, onClose, formData, setIsSubmitted }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Create a form instance with the submitted data as default values
  const { control, handleSubmit, formState: { errors, isSubmitting: isUpdating } } = useForm<FormData>({
    resolver: yupResolver(mainSchema),
    defaultValues: formData,
  });

  const handleUpdateSubmit = async (data: FormData) => {
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/v2/phone/a2p/registration`,
        data,
        getAuthHeaders()
      );
      showToast("Form updated successfully!", "success");
      setIsSubmitted?.(true);
    } catch (error) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.data) {
        const errorData = axiosError.response.data as { message?: string, error?: string };
        const errorMessage =
          errorData?.message || errorData?.error || "Something went wrong";
        showToast(errorMessage, "error");
      }
    }
  };

  const handleFormSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/v2/phone/a2p/registration/submit`,
        {}, // No form data sent
        getAuthHeaders()
      );
      showToast("Form submitted successfully!", "success");
      onClose();
    } catch (error) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.data) {
        const errorData = axiosError.response.data as { message?: string, error?: string };
        const errorMessage =
          errorData?.message || errorData?.error || "Something went wrong";
        showToast(errorMessage, "error");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="5xl"
      scrollBehavior="inside"
      classNames={{
        base: "max-h-[90vh]",
        body: "py-6",
      }}
    >
      <ModalContent>
        <ModalHeader className="flex items-center gap-3 pb-4">
          <CheckCircle className="text-green-500" size={24} />
          <div>
            <h2 className="text-xl font-semibold">Form Submitted Successfully!</h2>
            <p className="text-sm text-gray-500 font-normal">Review your submitted information below</p>
          </div>
        </ModalHeader>

        <ModalBody>
          <div className="space-y-8">
            {/* Conditionally make form fields read-only or editable */}
            <div className="space-y-6">
              <BusinessInformationSection control={control} errors={errors} />
              <AuthorizedRepresentativeSection control={control} errors={errors} />
              <BusinessAddressSection control={control} errors={errors} />
              <USMessagingProfileSection control={control} errors={errors} />
            </div>
          </div>
        </ModalBody>

        <ModalFooter className="flex justify-end">
          <div className="flex gap-2">
            <Button color="default" onPress={onClose}>
              Close
            </Button>
            <Button
              color="secondary"
              startContent={<Edit size={16} />}
              onPress={() => handleSubmit(handleUpdateSubmit)()}
              isLoading={isUpdating}
              disabled={isUpdating}
            >
              {isUpdating ? 'Updating...' : 'Update'}
            </Button>
            <Button
              color="primary"
              startContent={<Send size={16} />}
              onPress={handleFormSubmit}
              isLoading={isSubmitting}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </Button>
          </div>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default FormDataModal;
