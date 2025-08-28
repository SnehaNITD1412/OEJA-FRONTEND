import { useMemo, useState } from "react";
import PageMeta from "../components/common/PageMeta";
import Button from "../components/ui/button/Button";
import Input from "../components/form/input/InputField";

export default function Consultation() {
  const token = useMemo(() => localStorage.getItem("accessToken"), []);
  const API_BASE = useMemo(() => import.meta.env.VITE_API_URL || "/api", []);

  const [appointmentId, setAppointmentId] = useState("");
  const [apt, setApt] = useState<any>(null);

  type MedicineEntry = {
    name: string;
    dosageMg: string; // keep as string for input control; convert on submit
    dose: string;
    timings: { morning: boolean; afternoon: boolean; night: boolean };
    days: string;
  };

  const initialMedicine: MedicineEntry = {
    name: "",
    dosageMg: "",
    dose: "1",
    timings: { morning: true, afternoon: false, night: true },
    days: "5",
  };

  const [medicines, setMedicines] = useState<MedicineEntry[]>([initialMedicine]);
  const [advice, setAdvice] = useState("");

  // Reports upload state
  const [reportFiles, setReportFiles] = useState<FileList | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const fetchAppointment = async () => {
    if (!appointmentId) return;
    const res = await fetch(`${API_BASE}/appointments?id=${appointmentId}`, { headers: { Authorization: `Bearer ${token}` } });
    const json = await res.json();
    const row = Array.isArray(json?.data) ? json.data.find((x:any)=>x._id===appointmentId) : json?.data;
    setApt(row || null);
  };

  const submitPrescription = async () => {
    if (!apt?.patientId) return alert('Load appointment first');
    const prepared = medicines
      .filter(m => m.name.trim())
      .map(m => ({
        name: m.name,
        dosageMg: Number(m.dosageMg) || 0,
        dose: m.dose,
        timings: m.timings,
        days: Number(m.days) || 0,
      }));
    if (prepared.length === 0) return alert('Please add at least one medicine');
    const body = {
      patientId: apt.patientId,
      doctorId: apt.doctorId,
      medicines: prepared,
      advice,
    };
    const res = await fetch(`${API_BASE}/prescriptions`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    if (!res.ok) return alert('Failed to save prescription');
    alert('Prescription saved');
    setMedicines([initialMedicine]);
    setAdvice("");
  };

  const addMedicineRow = () => setMedicines(prev => [...prev, { ...initialMedicine }]);
  const removeMedicineRow = (index: number) => setMedicines(prev => prev.length > 1 ? prev.filter((_, i) => i !== index) : prev);
  const updateMedicine = (index: number, patch: Partial<MedicineEntry>) =>
    setMedicines(prev => prev.map((m, i) => i === index ? { ...m, ...patch } : m));

  const updateTiming = (index: number, key: keyof MedicineEntry["timings"], value: boolean) =>
    setMedicines(prev => prev.map((m, i) => i === index ? { ...m, timings: { ...m.timings, [key]: value } } : m));

  const uploadReports = async () => {
    if (!apt?.patientId) return alert('Load appointment first');
    if (!reportFiles || reportFiles.length === 0) return alert('Select at least one file');
    const form = new FormData();
    Array.from(reportFiles).forEach((f) => form.append('files', f));
    form.append('patientId', apt.patientId);
    form.append('doctorId', apt.doctorId);
    if (appointmentId) form.append('appointmentId', appointmentId);
    try {
      setIsUploading(true);
      const res = await fetch(`${API_BASE}/reports`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
      if (!res.ok) throw new Error('Upload failed');
      alert('Reports uploaded');
      setReportFiles(null);
      // clear the input element by resetting key via state if needed (not necessary here)
    } catch (e:any) {
      alert(e?.message || 'Failed to upload');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-5">
      <PageMeta title="Consultation" description="Conduct consultation, meet, prescriptions and reports" />
      <h2 className="text-xl font-semibold mb-4">Consultation</h2>

      <div className="mb-6 flex items-end gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Appointment ID</label>
          <Input value={appointmentId} onChange={(e)=>setAppointmentId(e.target.value)} placeholder="Enter appointment ID" />
        </div>
        <Button onClick={fetchAppointment}>Load</Button>
      </div>

      {apt ? (
        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{apt.patientName || apt.patientId}</p>
              <p className="text-sm text-gray-600">{[apt.age?`${apt.age}y`:null, apt.gender, apt.problem].filter(Boolean).join(' • ')}</p>
              <p className="text-sm text-gray-600">{apt.date ? new Date(apt.date).toLocaleString() : ''} {apt.startTime && `• ${apt.startTime}-${apt.endTime}`}</p>
            </div>
            <div>
              {apt.meetLink && (
                <a className="px-3 py-2 rounded bg-brand-500 text-white" href={apt.meetLink} target="_blank" rel="noreferrer">Join Meet</a>
              )}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-600 mb-6">Load an approved appointment to continue.</p>
      )}

      {/* Prescription form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border border-gray-200 rounded-lg bg-white">
        <div className="md:col-span-2 flex items-center justify-between">
          <h3 className="font-semibold">Prescription</h3>
          <Button onClick={addMedicineRow}>Add more</Button>
        </div>

        {medicines.map((m, idx) => (
          <div key={idx} className="md:col-span-2 border border-gray-100 rounded-lg p-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Medicine Name</label>
                <Input value={m.name} onChange={(e)=>updateMedicine(idx, { name: e.target.value })} placeholder="Paracetamol" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Dosage (mg)</label>
                <Input type="number" value={m.dosageMg} onChange={(e)=>updateMedicine(idx, { dosageMg: e.target.value })} placeholder="500" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Dose (tablets)</label>
                <Input type="number" value={m.dose} onChange={(e)=>updateMedicine(idx, { dose: e.target.value })} placeholder="1" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Timings</label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={m.timings.morning} onChange={(e)=>updateTiming(idx, 'morning', e.target.checked)}/> Morning</label>
                  <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={m.timings.afternoon} onChange={(e)=>updateTiming(idx, 'afternoon', e.target.checked)}/> Afternoon</label>
                  <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={m.timings.night} onChange={(e)=>updateTiming(idx, 'night', e.target.checked)}/> Night</label>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Days</label>
                <Input type="number" value={m.days} onChange={(e)=>updateMedicine(idx, { days: e.target.value })} placeholder="5" />
              </div>
            </div>
            <div className="mt-3 text-right">
              <Button onClick={() => removeMedicineRow(idx)}>
                Remove
              </Button>
            </div>
          </div>
        ))}

        <div className="md:col-span-2">
          <label className="block text-xs text-gray-500 mb-1">Advice</label>
          <textarea className="w-full border rounded-lg p-3 text-sm" rows={3} value={advice} onChange={(e)=>setAdvice(e.target.value)} placeholder="Drink water, rest, etc."></textarea>
        </div>
        <div className="md:col-span-2">
          <Button onClick={submitPrescription}>Save Prescription</Button>
        </div>
      </div>

      {/* Reports upload */}
      <div className="mt-6 p-4 border border-gray-200 rounded-lg bg-white">
        <h3 className="font-semibold mb-3">Upload Reports</h3>
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1">Select files (PDF, images)</label>
            <input
              type="file"
              multiple
              onChange={(e) => setReportFiles(e.target.files)}
              className="block w-full text-sm text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
            />
          </div>
          <div>
            <Button onClick={uploadReports}>
              {isUploading ? 'Uploading…' : 'Upload'}
            </Button>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-2">Ensure an appointment is loaded so we can associate the reports with the patient.</p>
      </div>
    </div>
  );
}

