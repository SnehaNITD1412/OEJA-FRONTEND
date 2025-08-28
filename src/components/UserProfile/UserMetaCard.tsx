// File: src/components/UserProfile/UserMetaCard.tsx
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
}

export default function UserMetaCard({ data }: { data: UserData }) {
  const { isOpen, openModal, closeModal } = useModal();
  
  const handleSave = () => {
    closeModal();
  };

  // Get primary practice location
  const primaryLocation = data.practiceLocations?.[0];

  return (
    <>
      <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col items-center w-full gap-6 xl:flex-row">
            <div className="w-20 h-20 overflow-hidden border border-gray-200 rounded-full dark:border-gray-800">
              <img 
                src={`${(import.meta.env.VITE_API_URL || '/api').replace('/api','')}/${data.profilePhotoPath}`} 
                alt={data.fullName} 
                onError={(e) => { e.currentTarget.src = '/images/user/owner.jpg'; }} 
                className="object-cover w-full h-full" 
              />
            </div>
            <div className="order-3 xl:order-2">
              <h4 className="mb-2 text-lg font-semibold text-center text-gray-800 dark:text-white/90 xl:text-left">
                Dr. {data.fullName}
              </h4>
              <div className="flex flex-col items-center gap-1 text-center xl:flex-row xl:gap-3 xl:text-left">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {data.specialization || 'Specialization not specified'}
                </p>
                <div className="hidden h-3.5 w-px bg-gray-300 dark:bg-gray-700 xl:block"></div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {primaryLocation?.clinicAddress ? 
                    primaryLocation.clinicAddress.split(',')[0] + ', India' : 
                    'Location not specified'
                  }
                </p>
              </div>
              <div className="mt-2 text-center xl:text-left">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {data.qualification} • {data.experience} years experience
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Reg. No: {data.medicalRegNumber}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button onClick={openModal} variant="outline" size="sm">
              Edit Profile
            </Button>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal isOpen={isOpen} onClose={closeModal}>
        <div className="p-6">
          <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
            Edit Profile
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
              <Label>Specialization</Label>
              <Input 
                type="text" 
                value={data.specialization} 
                onChange={() => {}} 
                disabled 
              />
            </div>
            <div className="flex gap-4">
              <Button onClick={handleSave} size="sm">
                Save Changes
              </Button>
              <Button onClick={closeModal} variant="outline" size="sm">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}