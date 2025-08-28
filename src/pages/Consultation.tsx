import { useMemo, useState } from "react";
import PageMeta from "../components/common/PageMeta";
import Button from "../components/ui/button/Button";
import Input from "../components/form/input/InputField";

export default function Consultation() {
  const token = useMemo(() => localStorage.getItem("accessToken"), []);
  const API_BASE = useMemo(() => import.meta.env.VITE_API_URL || "/api", []);

  const [appointmentId, setAppointmentId] = useState("");
  const [apt, setApt] = useState<any>(null);

  const [medicineName, setMedicineName] = useState("");
  const [dosageMg, setDosageMg] = useState("");
  const [dose, setDose] = useState("1");
  const [timing, setTiming] = useState({ morning: true, afternoon: false, night: true });
  const [days, setDays] = useState("5");
  const [advice, setAdvice] = useState("");

  const fetchAppointment = async () => {
    if (!appointmentId) return;
    const res = await fetch(`${API_BASE}/appointments?id=${appointmentId}`, { headers: { Authorization: `Bearer ${token}` } });
    const json = await res.json();
    const row = Array.isArray(json?.data) ? json.data.find((x:any)=>x._id===appointmentId) : json?.data;
    setApt(row || null);
  };

  const submitPrescription = async () => {
    if (!apt?.patientId) return alert('Load appointment first');
    const body = {
      patientId: apt.patientId,
      doctorId: apt.doctorId,
      medicines: [{ name: medicineName, dosageMg: Number(dosageMg)||0, dose, timings: timing, days: Number(days)||0 }],
      advice,
    };
    const res = await fetch(`${API_BASE}/prescriptions`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    if (!res.ok) return alert('Failed to save prescription');
    alert('Prescription saved');
    setMedicineName(""); setDosageMg(""); setDose("1"); setTiming({morning:true,afternoon:false,night:true}); setDays("5"); setAdvice("");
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
        <div className="md:col-span-2"><h3 className="font-semibold">Prescription</h3></div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Medicine Name</label>
          <Input value={medicineName} onChange={(e)=>setMedicineName(e.target.value)} placeholder="Paracetamol" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Dosage (mg)</label>
          <Input type="number" value={dosageMg} onChange={(e)=>setDosageMg(e.target.value)} placeholder="500" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Dose (tablets)</label>
          <Input type="number" value={dose} onChange={(e)=>setDose(e.target.value)} placeholder="1" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Timings</label>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={timing.morning} onChange={e=>setTiming({...timing, morning:e.target.checked})}/> Morning</label>
            <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={timing.afternoon} onChange={e=>setTiming({...timing, afternoon:e.target.checked})}/> Afternoon</label>
            <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={timing.night} onChange={e=>setTiming({...timing, night:e.target.checked})}/> Night</label>
          </div>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Days</label>
          <Input type="number" value={days} onChange={(e)=>setDays(e.target.value)} placeholder="5" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-gray-500 mb-1">Advice</label>
          <textarea className="w-full border rounded-lg p-3 text-sm" rows={3} value={advice} onChange={(e)=>setAdvice(e.target.value)} placeholder="Drink water, rest, etc."></textarea>
        </div>
        <div className="md:col-span-2">
          <Button onClick={submitPrescription}>Save Prescription</Button>
        </div>
      </div>

      {/* Reports upload (stub UI – wire to your POST /api/reports) */}
      <div className="mt-6 p-4 border border-gray-200 rounded-lg bg-white">
        <h3 className="font-semibold mb-3">Upload Report</h3>
        <p className="text-sm text-gray-600">Add an upload widget here wired to POST /api/reports with patientId.</p>
      </div>
    </div>
  );
}

