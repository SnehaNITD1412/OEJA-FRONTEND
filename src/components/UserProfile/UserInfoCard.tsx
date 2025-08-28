// File: components/UserProfile/UserInfoCard.tsx
import { useModal } from "../../hooks/useModal";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Input from "../form/input/InputField";
import Label from "../form/Label";

interface UserData {
  fullName: string;
  gender: string;
  dob: string;
  contactNumber: string;
  medicalRegNumber: string;
  qualification: string;
  specialization: string;
  experience: string;
  practiceLocations: Array<{
    clinicName: string;
    clinicAddress: string;
    startTime: string;
    endTime: string;
  }>;
  onlineStartTime: string;
  onlineEndTime: string;
  profilePhotoPath: string;
  user?: {
    email: string;
    firstName: string;
  };
}

export default function UserInfoCard({ data }: { data: UserData }) {
  const { isOpen, openModal, closeModal } = useModal();

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not specified';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  if (!data) return null;

  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex-1">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">
            Personal & Professional Information
          </h4>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
            <div>
              <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Full Name</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{data.fullName}</p>
            </div>
            <div>
              <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Gender</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{data.gender || 'Not specified'}</p>
            </div>
            <div>
              <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Date of Birth</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{formatDate(data.dob)}</p>
            </div>
            <div>
              <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Contact Number</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{data.contactNumber}</p>
            </div>
            <div>
              <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Email</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{data.user?.email || 'Not specified'}</p>
            </div>
            <div>
              <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Experience</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{data.experience} years</p>
            </div>
            <div>
              <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Qualification</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{data.qualification}</p>
            </div>
            <div>
              <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Registration No.</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{data.medicalRegNumber}</p>
            </div>
            <div>
              <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Specialization</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{data.specialization}</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Button onClick={openModal} variant="outline" size="sm">
            Edit Info
          </Button>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={isOpen} onClose={closeModal}>
        <div className="p-6">
          <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
            Edit Personal Information
          </h3>
          <div className="space-y-4">
            <div>
              <Label>Full Name</Label>
              <Input 
                type="text" 
                value={data.fullName} 
                onChange={() => {}} 
                disabled 
              />
            </div>
            <div>
              <Label>Contact Number</Label>
              <Input 
                type="tel" 
                value={data.contactNumber} 
                onChange={() => {}} 
                disabled 
              />
            </div>
            <div className="flex gap-4">
              <Button onClick={closeModal} variant="outline" size="sm">
                Close
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
