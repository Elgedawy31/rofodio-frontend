import { useState } from 'react';
import { MoveLeft, RefreshCw, ChevronDown, ChevronUp, MoreVertical } from 'lucide-react';
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Button } from '@heroui/react';
import VerifyPasswordModal from '@/partials/password/modals/VerifyPasswordModal';
import UpdatePasswordModal from '@/partials/password/modals/UpdatePasswordModal';
import femaleChecklist from '@/assets/female-checklist.png';
import DeletePasswordModal from '@/partials/password/modals/DeletePasswordModal';
import ViewPasswordModal from '@/partials/password/modals/ViewPasswordModal';
import CardContainer from "@rofodio/ui/card-container";
import { useNavigate } from 'react-router-dom';
import courseraLogo from '@/assets/platforms-logos/coursera-logo.png';
import Container from '@rofodio/ui/container';

const PasswordCheckUp = () => {
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState<boolean>(false);
  const [isUpdatePasswordModalOpen, setIsUpdatePasswordModalOpen] = useState<boolean>(false);
  const [isViewPasswordModalOpen, setIsViewPasswordModalOpen] = useState<boolean>(false);
  const [isDeletePasswordModalOpen, setIsDeletePasswordModalOpen] = useState<boolean>(false);
  const [expandedSections, setExpandedSections] = useState<string[]>(['compromised']);
  const [showResults, setShowResults] = useState(false);

  const navigate = useNavigate();

  const handleOpenVerifyModal = () => {
    setIsVerifyModalOpen(true);
  };

  const handleCloseVerifyModal = () => {
    setIsVerifyModalOpen(false);
  };

  const handleOpenUpdateModal = () => {
    setIsUpdatePasswordModalOpen(true);
  };

  const handleCloseUpdateModal = () => {
    setIsUpdatePasswordModalOpen(false);
  };

  const handleVerifyPassword = (password: string) => {
    // Here you would typically verify the password with an API
    console.log('Verifying password:', password);
    // For demo purposes, just close the modal and show results
    setIsVerifyModalOpen(false);
    setShowResults(true);
  };

  const handleSavePassword = (password: string) => {
    // Here you would typically save the updated password with an API
    console.log('Saving updated password:', password);
    // For demo purposes, just close the modal
    setIsUpdatePasswordModalOpen(false);
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  // Initial view with illustration and description
  const renderInitialView = () => (
    <div className="flex flex-col items-center justify-center flex-grow">
      {/* Illustration */}
      <div className="mb-8 mt-12">
        <img src={femaleChecklist} alt="Password checkup illustration" className="w-full" />
      </div>

      {/* Description text */}
      <div className="text-center mb-6 max-w-md">
        <p className="text-sm text-gray-700 mb-4">
          Check the security of passwords you've saved to your Google Account. Learn if they were
          compromised, see how strong they are and if you've used any more than once.
        </p>
        <p className="text-sm text-gray-700">To get started, you'll need to verify it's you.</p>
      </div>

      {/* Check passwords button */}
      <button
        className="px-6 py-2 w-fit bg-primary-700 text-white border border-primary-700  dark:text-primary-400 dark:border-primary-400 font-medium rounded-full"
        onClick={handleOpenVerifyModal}
      >
        Check passwords
      </button>
    </div>
  );

  // Results view showing password issues
  const renderResultsView = () => {
    return (
      <div className="w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-gray-600 dark:text-gray-300">
            Check your saved password for 9 sites and apps
          </h2>
          <button className="text-gray-500 hover:text-gray-700">
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Password issues sections */}
        <div className="space-y-2">
          {/* Reused passwords section */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div
              className="flex items-center justify-between p-4 cursor-pointer bg-white"
              onClick={() => toggleSection('reused')}
            >
              <div className="flex items-center">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-600 to-orange-300 flex items-center justify-center text-white mr-3">
                  <span className="text-xs">!</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold">5 reused password</h3>
                  <p className="text-sm text-gray-900">Create unique passwords</p>
                </div>
              </div>
              {expandedSections.includes('reused') ? (
                <ChevronUp size={20} className="text-gray-400" />
              ) : (
                <ChevronDown size={20} className="text-gray-400" />
              )}
            </div>

            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${expandedSections.includes('reused') ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}
            >
              <div className="p-4 bg-gray-50 border-t border-gray-200">
                {/* Content for reused passwords would go here */}
                <p className="text-sm text-gray-600">List of reused passwords would appear here.</p>
              </div>
            </div>
          </div>

          {/* Weak passwords section */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div
              className="flex items-center justify-between p-4 cursor-pointer bg-white"
              onClick={() => toggleSection('weak')}
            >
              <div className="flex items-center">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-600 to-orange-300 flex items-center justify-center text-white mr-3">
                  <span className="text-xs">!</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold">4 weak passwords</h3>
                  <p className="text-sm text-gray-900">create strong passwords</p>
                </div>
              </div>
              {expandedSections.includes('weak') ? (
                <ChevronUp size={20} className="text-gray-400" />
              ) : (
                <ChevronDown size={20} className="text-gray-400" />
              )}
            </div>

            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${expandedSections.includes('weak') ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}
            >
              <div className="p-4 bg-gray-50 border-t border-gray-200">
                {/* Content for weak passwords would go here */}
                <p className="text-sm text-gray-600">List of weak passwords would appear here.</p>
              </div>
            </div>
          </div>

          {/* Compromised passwords section */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div
              className="flex items-center justify-between p-4 cursor-pointer bg-white"
              onClick={() => toggleSection('compromised')}
            >
              <div className="flex items-center">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-red-600 to-red-300 flex items-center justify-center text-white mr-3">
                  <span className="text-xs">!</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold">1 compromised password</h3>
                  <p className="text-sm text-gray-900">You should change it now</p>
                </div>
              </div>
              {expandedSections.includes('compromised') ? (
                <ChevronUp size={20} className="text-gray-400" />
              ) : (
                <ChevronDown size={20} className="text-gray-400" />
              )}
            </div>

            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${expandedSections.includes('compromised')
                ? 'max-h-96 opacity-100'
                : 'max-h-0 opacity-0'
                }`}
            >
              <div className="p-4">
                <div className="mb-12">
                  <h3 className="text-sm font-semibold">Change these passwords now</h3>
                  <p>
                    Change these passwords now Some of your saved passwords were exposed in a
                    non-Google data breach. You should change them now.
                  </p>
                </div>
                <h3 className="text-sm font-semibold mb-4">This account is at risk</h3>
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded flex items-center justify-center mr-3 overflow-hidden">
                      <img
                        src={courseraLogo}
                        alt={`coursera-logo`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <h5 className="text-sm font-medium">Coursera.org</h5>
                      <p className="text-xs text-gray-500">Yasmine.salama.me@gmail.com</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <button
                      className="px-4 py-2 w-fit hover:bg-primary-700 hover:text-white border border-primary-700 text-primary-700 dark:text-primary-400 dark:border-primary-400 mr-2 font-semibold rounded-full"
                      onClick={handleOpenUpdateModal}
                    >
                      Check password
                    </button>
                    <Dropdown>
                      <DropdownTrigger>
                        <button className="text-gray-400">
                          <MoreVertical size={16} />
                        </button>
                      </DropdownTrigger>

                      <DropdownMenu>
                        <DropdownItem key="view" onClick={() => setIsViewPasswordModalOpen(true)}>
                          View password
                        </DropdownItem>
                        <DropdownItem
                          key="update"
                          onClick={() => setIsUpdatePasswordModalOpen(true)}
                        >
                          Update saved password
                        </DropdownItem>
                        <DropdownItem
                          key="delete"
                          onClick={() => setIsDeletePasswordModalOpen(true)}
                        >
                          Delete password
                        </DropdownItem>
                        <DropdownItem key="dismiss" onClick={() => console.log('Dismiss warning')}>
                          Dismiss warning
                        </DropdownItem>
                      </DropdownMenu>
                    </Dropdown>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Container>
      <CardContainer className="!flex-1 space-y-6">
        <h1 className="text-2xl font-semibold mb-6 flex items-center">
          <MoveLeft
            className="mr-2 cursor-pointer"
            onClick={() => {
              navigate(-1);
            }}
          />
          Password checkup
        </h1>

        {showResults ? renderResultsView() : renderInitialView()}

        {/* Verify Password Modal */}
        <VerifyPasswordModal
          isOpen={isVerifyModalOpen}
          onClose={handleCloseVerifyModal}
          onVerify={handleVerifyPassword}
        />

        {/* Update Password Modal */}
        <UpdatePasswordModal
          isOpen={isUpdatePasswordModalOpen}
          onClose={handleCloseUpdateModal}
          onSave={handleSavePassword}
          siteName="Coursera.org"
          username="jeskanelson@admin.com"
        />
        <ViewPasswordModal
          isOpen={isViewPasswordModalOpen}
          onClose={() => setIsViewPasswordModalOpen(false)}
        />
        <DeletePasswordModal
          isOpen={isDeletePasswordModalOpen}
          onClose={() => setIsDeletePasswordModalOpen(false)}
        />
      </CardContainer>
    </Container>
  );
};

export default PasswordCheckUp;
