import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Label from "../form/Label"; // Assuming you have these components
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";

export default function CompleteProfileForm() {
    // State for all form fields
    const [fullName, setFullName] = useState("");
    const [gender, setGender] = useState("");
    const [dob, setDob] = useState("");
    const [contactNumber, setContactNumber] = useState("");
    const [medicalRegNumber, setMedicalRegNumber] = useState("");
    const [qualification, setQualification] = useState("");
    const [specialization, setSpecialization] = useState("");
    const [experience, setExperience] = useState("");
    
    // State for multiple practice locations
    const [practiceLocations, setPracticeLocations] = useState([
        { clinicName: "", clinicAddress: "", startTime: "", endTime: "" }
    ]);
    
    // State for online consultation timings
    const [onlineStartTime, setOnlineStartTime] = useState("");
    const [onlineEndTime, setOnlineEndTime] = useState("");
    
    // State for file uploads
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [idProof, setIdProof] = useState(null);
    const [regCertificate, setRegCertificate] = useState(null);
    const [degreeCertificate, setDegreeCertificate] = useState(null);

    const navigate = useNavigate();

    // --- Functions to handle multiple locations ---
    const handleLocationChange = (index, event) => {
        const values = [...practiceLocations];
        values[index][event.target.name] = event.target.value;
        setPracticeLocations(values);
    };

    const addLocationField = () => {
        setPracticeLocations([...practiceLocations, { clinicName: "", clinicAddress: "", startTime: "", endTime: "" }]);
    };

    const removeLocationField = (index) => {
        if (practiceLocations.length > 1) {
            const values = [...practiceLocations];
            values.splice(index, 1);
            setPracticeLocations(values);
        }
    };
    // ---------------------------------------------

    const handleSubmit = async (event) => {
        event.preventDefault();

        const formData = new FormData();
        formData.append('fullName', fullName);
        formData.append('gender', gender);
        formData.append('dob', dob);
        formData.append('contactNumber', contactNumber);
        formData.append('medicalRegNumber', medicalRegNumber);
        formData.append('qualification', qualification);
        formData.append('specialization', specialization);
        formData.append('experience', experience);
        
        formData.append('practiceLocations', JSON.stringify(practiceLocations));
        
        formData.append('onlineStartTime', onlineStartTime);
        formData.append('onlineEndTime', onlineEndTime);
        
        if(profilePhoto) formData.append('profilePhoto', profilePhoto);
        if(idProof) formData.append('idProof', idProof);
        if(regCertificate) formData.append('regCertificate', regCertificate);
        if(degreeCertificate) formData.append('degreeCertificate', degreeCertificate);

        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                alert("You are not logged in. Please log in again.");
                navigate('/signin');
                return;
            }

            const API_BASE = import.meta.env.VITE_API_URL || '/api';
            const response = await fetch(`${API_BASE}/complete-profile`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Profile submission failed');
            }

            alert(data.message);
            navigate('/dashboard');

        } catch (error) {
            console.error('Profile submission error:', error);
            alert(`Error: ${error.message}`);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-100">
            <div className="w-full max-w-4xl p-8 space-y-8 bg-white rounded-lg shadow-xl">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-800">Complete Your Professional Profile</h1>
                    <p className="mt-2 text-gray-600">This information is mandatory to activate your account.</p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Section 1: Identity & Verification */}
                    <fieldset className="p-6 border rounded-lg">
                        <legend className="px-2 text-xl font-semibold text-gray-700">Identity & Verification</legend>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            <div>
                                <Label>Full Name*</Label>
                                <Input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                            </div>
                            <div>
                                <Label>Gender*</Label>
                                <select value={gender} onChange={(e) => setGender(e.target.value)} required className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <Label>Date of Birth*</Label>
                                <Input type="date" value={dob} onChange={(e) => setDob(e.target.value)} required />
                            </div>
                            <div>
                                <Label>Contact Number*</Label>
                                <Input type="tel" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} required />
                            </div>
                            <div>
                                <Label>Government ID Proof (Aadhar/PAN)*</Label>
                                <Input type="file" onChange={(e) => setIdProof(e.target.files[0])} required />
                            </div>
                             <div>
                                <Label>Profile Photo*</Label>
                                <Input type="file" onChange={(e) => setProfilePhoto(e.target.files[0])} required />
                            </div>
                        </div>
                    </fieldset>

                    {/* Section 2: Professional & Medical Verification */}
                    <fieldset className="p-6 border rounded-lg">
                        <legend className="px-2 text-xl font-semibold text-gray-700">Professional & Medical Verification</legend>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            <div>
                                <Label>Medical Registration Number*</Label>
                                <Input type="text" value={medicalRegNumber} onChange={(e) => setMedicalRegNumber(e.target.value)} required />
                            </div>
                            <div>
                                <Label>Years of Experience*</Label>
                                <Input type="number" min="0" value={experience} onChange={(e) => setExperience(e.target.value)} required />
                            </div>
                            <div>
                                <Label>Highest Qualification*</Label>
                                <Input type="text" placeholder="e.g., MBBS, MD (Cardiology)" value={qualification} onChange={(e) => setQualification(e.target.value)} required />
                            </div>
                            <div>
                                <Label>Specialization*</Label>
                                <Input type="text" placeholder="e.g., Cardiologist" value={specialization} onChange={(e) => setSpecialization(e.target.value)} required />
                            </div>
                             <div>
                                <Label>Registration Certificate (Upload)*</Label>
                                <Input type="file" onChange={(e) => setRegCertificate(e.target.files[0])} required />
                            </div>
                            <div>
                                <Label>Degree Certificate (Upload)*</Label>
                                <Input type="file" onChange={(e) => setDegreeCertificate(e.target.files[0])} required />
                            </div>
                        </div>
                    </fieldset>
                    
                    {/* Section 3: Practice Location & Timings */}
                     <fieldset className="p-6 border rounded-lg">
                        <legend className="px-2 text-xl font-semibold text-gray-700">Practice & Consultation</legend>
                        
                        {/* Dynamic Location Fields */}
                        {practiceLocations.map((location, index) => (
                            <div key={index} className="p-4 mb-4 border rounded-md bg-gray-50 relative">
                                <h4 className="font-semibold mb-2">Practice Location #{index + 1}</h4>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div>
                                        <Label>Clinic/Hospital Name*</Label>
                                        <Input type="text" name="clinicName" value={location.clinicName} onChange={event => handleLocationChange(index, event)} required />
                                    </div>
                                    <div>
                                        <Label>Clinic Timings*</Label>
                                        <div className="flex items-center gap-2">
                                            <Input type="time" name="startTime" value={location.startTime} onChange={event => handleLocationChange(index, event)} required />
                                            <span>to</span>
                                            <Input type="time" name="endTime" value={location.endTime} onChange={event => handleLocationChange(index, event)} required />
                                        </div>
                                    </div>
                                    <div className="md:col-span-2">
                                        <Label>Clinic/Hospital Full Address*</Label>
                                        <textarea name="clinicAddress" value={location.clinicAddress} onChange={event => handleLocationChange(index, event)} required rows="2" className="w-full px-3 py-2 border rounded-lg"></textarea>
                                    </div>
                                </div>
                                {practiceLocations.length > 1 && (
                                    <button type="button" onClick={() => removeLocationField(index)} className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold text-lg">
                                        &times;
                                    </button>
                                )}
                            </div>
                        ))}
                        <Button type="button" onClick={addLocationField} className="mt-2">
                            + Add Another Location
                        </Button>

                        <hr className="my-6"/>

                        {/* Online Consultation Timings */}
                        <div>
                            <Label>Online Consultation Timings*</Label>
                            <div className="flex items-center gap-2 max-w-md">
                                <Input type="time" value={onlineStartTime} onChange={(e) => setOnlineStartTime(e.target.value)} required />
                                <span>to</span>
                                <Input type="time" value={onlineEndTime} onChange={(e) => setOnlineEndTime(e.target.value)} required />
                            </div>
                        </div>

                    </fieldset>

                    <div>
                        <Button type="submit" className="w-full">
                            Submit Profile for Verification
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
