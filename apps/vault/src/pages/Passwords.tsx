import { X, Shield } from 'lucide-react';
import SavedPasswords from '@/partials/password/components/SavedPasswords';
import { useNavigate } from 'react-router-dom';
import CardContainer from '@rofodio/ui/card-container';
import rafiki from '@/assets/password/rafiki.png'
import Container from '@rofodio/ui/container';
import { Image } from '@heroui/react';
export default function Password() {
  const navigate = useNavigate();

  return (
    <Container>
      <CardContainer className="!flex-1 space-y-6">
        {/* Title */}
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-defult-500 dark:text-gray-300" />
          <h1 className="text-2xl text-mainText dark:text-gray-200 font-semibold">Password</h1>
        </div>

        {/* Password checkup card */}
        <div className="p-6 pr-16 mb-10 border border-gray-200 dark:border-gray-700 rounded-3xl bg-gray-50 dark:bg-gray-800">
          <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-14">
            {/* Illustration */}
            <div className="w-40 flex-shrink-0">
              <Image
                alt="HeroUI hero Image"
                src="https://heroui.com/images/hero-card-complete.jpeg"
                width={'full'}
              />
            </div>

            {/* Text & Button */}
            <div className="flex-1 flex flex-col gap-12">
              <div className="flex flex-col gap-4">
                <h2 className="text-2xl font-semibold">Password checkup</h2>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Check your saved password to strengthen your security and stay safer online
                </p>
              </div>
              <button
                className="px-8 py-2 w-fit hover:bg-primary-700 hover:text-white border border-primary-700 text-primary-700 dark:text-primary-400 dark:border-primary-400 font-medium rounded-full"
                onClick={() => navigate('/password-checkup')}
              >
                Check password
              </button>
            </div>

            {/* Close icon */}
            <X className="w-6 h-6 cursor-pointer text-gray-500 dark:text-gray-400 self-start lg:self-auto" />
          </div>
        </div>

        {/* Saved passwords section */}
        <SavedPasswords />
      </CardContainer>
    </Container>
  );
}
