import { useState } from "react";
import { useModal } from "../../hooks/useModal";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Input from "../form/input/InputField";
import Label from "../form/Label";

interface PracticeLocation {
  clinicName: string;
  clinicAddress: string;
  startTime: string;
  endTime: string;
}

interface UserData {
  fullName: string;
  gender: string;
  dob: string;
  contactNumber: string;
  medicalRegNumber: string;
  qualification: string;
  specialization: string;
  experience: string;
  practiceLocations: PracticeLocation[];
  onlineStartTime: string;
  onlineEndTime: string;
  profilePhotoPath: string;
}

export default function UserAddressCard({ data }: { data: UserData }) {
  const { isOpen, openModal, closeModal } = useModal();
  const [editingLocations, setEditingLocations] = useState<PracticeLocation[]>(data.practiceLocations || []);
  const [editingOnlineStart, setEditingOnlineStart] = useState(data.onlineStartTime);
  const [editingOnlineEnd, setEditingOnlineEnd] = useState(data.onlineEndTime);

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        alert('Please login again to continue');
        return;
      }

      console.log('Attempting to save practice locations...');
      console.log('Data to save:', { editingLocations, editingOnlineStart, editingOnlineEnd });

      // Try the new update endpoint first
      let success = false;
      let errorMessage = '';
      
      try {
        console.log('Trying new endpoint: /update-practice-locations');
        const API_BASE = import.meta.env.VITE_API_URL || '/api';
        const response = await fetch(`${API_BASE}/update-practice-locations`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            practiceLocations: editingLocations,
            onlineStartTime: editingOnlineStart,
            onlineEndTime: editingOnlineEnd
          })
        });

        console.log('Response status:', response.status);
        
        if (response.ok) {
          success = true;
          console.log('Successfully updated via new endpoint');
        } else {
          const errorData = await response.json();
          errorMessage = errorData.error || `HTTP ${response.status}`;
          console.log('New endpoint failed:', errorMessage);
        }
      } catch (error) {
        console.log('New endpoint not available or network error:', error);
      }

      // If new endpoint failed, try the complete-profile endpoint with minimal data
      if (!success) {
        try {
          console.log('Trying fallback endpoint: /complete-profile');
          const API_BASE = import.meta.env.VITE_API_URL || '/api';
          const response = await fetch(`${API_BASE}/complete-profile`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              // Only send the fields we're updating
              practiceLocations: editingLocations,
              onlineStartTime: editingOnlineStart,
              onlineEndTime: editingOnlineEnd,
              // Add a flag to indicate this is a partial update
              isPartialUpdate: true,
              // Add minimal required fields to satisfy validation
              fullName: data.fullName || '',
              gender: data.gender || '',
              dob: data.dob || '',
              contactNumber: data.contactNumber || '',
              medicalRegNumber: data.medicalRegNumber || '',
              qualification: data.qualification || '',
              specialization: data.specialization || '',
              experience: data.experience || ''
            })
          });

          console.log('Complete-profile response status:', response.status);
          
          if (response.ok) {
            success = true;
            console.log('Successfully updated via complete-profile endpoint');
          } else {
            const errorData = await response.json();
            errorMessage = errorData.error || `HTTP ${response.status}`;
            console.log('Complete-profile endpoint failed:', errorMessage);
            throw new Error(errorMessage);
          }
        } catch (error) {
          console.error('Complete-profile update failed:', error);
          throw error;
        }
      }

      if (success) {
        // Update the local data immediately
        data.practiceLocations = [...editingLocations];
        data.onlineStartTime = editingOnlineStart;
        data.onlineEndTime = editingOnlineEnd;
        
        // Close modal and show success message
        closeModal();
        alert('Practice locations updated successfully!');
        
        // Force a re-render
        window.dispatchEvent(new CustomEvent('profileDataUpdated'));
      }
    } catch (error) {
      console.error('Failed to update practice locations:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to update practice locations';
      
      // Show more helpful error message
      if (errorMessage.includes('All 4 documents are required')) {
        alert(`Error: ${errorMessage}\n\nThis means your backend needs a new endpoint for updating practice locations only.\n\nPlease add this route to your backend:\n\napp.post('/update-practice-locations', requireAuth, async (req, res) => {\n  // Update practice locations logic\n});`);
      } else {
        alert(`Failed to update practice locations: ${errorMessage}`);
      }
    }
  };

  const addLocation = () => {
    setEditingLocations([...editingLocations, {
      clinicName: '',
      clinicAddress: '',
      startTime: '',
      endTime: ''
    }]);
  };

  const removeLocation = (index: number) => {
    if (editingLocations.length > 1) {
      setEditingLocations(editingLocations.filter((_, i) => i !== index));
    }
  };

  const updateLocation = (index: number, field: keyof PracticeLocation, value: string) => {
    const updated = [...editingLocations];
    updated[index] = { ...updated[index], [field]: value };
    setEditingLocations(updated);
  };

  if (!data) {
    return null;
  }

  return (
    <>
      <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">
              Practice Locations & Consultation Hours
            </h4>

            {/* Practice Locations */}
            <div className="mb-6">
              <h5 className="mb-3 text-md font-medium text-gray-700 dark:text-gray-300">
                Practice Locations
              </h5>
              {data.practiceLocations && data.practiceLocations.length > 0 ? (
                <div className="space-y-4">
                  {data.practiceLocations.map((location, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg dark:border-gray-700">
                      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        <div>
                          <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Clinic Name</p>
                          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{location.clinicName}</p>
                        </div>
                        <div>
                          <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Timings</p>
                          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                            {location.startTime} - {location.endTime}
                          </p>
                        </div>
                        <div className="col-span-2">
                          <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Address</p>
                          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{location.clinicAddress}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">No practice locations specified</p>
              )}
            </div>

            {/* Online Consultation Hours */}
            <div>
              <h5 className="mb-3 text-md font-medium text-gray-700 dark:text-gray-300">
                Online Consultation Hours
              </h5>
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Start Time</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                    {data.onlineStartTime || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">End Time</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                    {data.onlineEndTime || 'Not specified'}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button onClick={openModal} variant="outline" size="sm">
              Edit Locations
            </Button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal isOpen={isOpen} onClose={closeModal}>
        <div className="p-6 max-w-4xl">
          <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
            Edit Practice Locations & Consultation Hours
          </h3>
          
          <div className="space-y-6">
            {/* Practice Locations */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-md font-medium text-gray-700 dark:text-gray-300">Practice Locations</h4>
                <Button onClick={addLocation} size="sm">
                  + Add Location
                </Button>
              </div>
              
              <div className="space-y-4">
                {editingLocations.map((location, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-lg dark:border-gray-700">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="text-sm font-medium">Location {index + 1}</h5>
                      {editingLocations.length > 1 && (
                        <Button 
                          onClick={() => removeLocation(index)} 
                          variant="outline" 
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                      <div>
                        <Label>Clinic Name</Label>
                        <Input
                          type="text"
                          value={location.clinicName}
                          onChange={(e) => updateLocation(index, 'clinicName', e.target.value)}
                          placeholder="Enter clinic name"
                        />
                      </div>
                      <div>
                        <Label>Start Time</Label>
                        <Input
                          type="time"
                          value={location.startTime}
                          onChange={(e) => updateLocation(index, 'startTime', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>End Time</Label>
                        <Input
                          type="time"
                          value={location.endTime}
                          onChange={(e) => updateLocation(index, 'endTime', e.target.value)}
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <Label>Full Address</Label>
                        <Input
                          type="text"
                          value={location.clinicAddress}
                          onChange={(e) => updateLocation(index, 'clinicAddress', e.target.value)}
                          placeholder="Enter full address"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Online Consultation Hours */}
            <div>
              <h4 className="mb-3 text-md font-medium text-gray-700 dark:text-gray-300">Online Consultation Hours</h4>
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <div>
                  <Label>Start Time</Label>
                  <Input
                    type="time"
                    value={editingOnlineStart}
                    onChange={(e) => setEditingOnlineStart(e.target.value)}
                  />
                </div>
                <div>
                  <Label>End Time</Label>
                  <Input
                    type="time"
                    value={editingOnlineEnd}
                    onChange={(e) => setEditingOnlineEnd(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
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
