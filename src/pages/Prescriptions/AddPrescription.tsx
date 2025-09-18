import React from 'react';
import { apiFetch } from '../../api';
import PrescriptionForm from './PrescriptionForm';

const AddPrescription: React.FC = () => {
  const handleSubmit = (data: {
    patientId: string;
    prescription: string;
    notes?: string;
    feedback?: string;
  }) => {
    // Send prescription to API (placeholder)
    apiFetch('/prescriptions', { method: 'POST', body: JSON.stringify(data) }).catch(() => {});
    // Optional: show a UI toast here
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Add Prescription</h2>
      <PrescriptionForm onSubmit={handleSubmit} />
    </div>
  );
};

export default AddPrescription;
