import { useEffect, useMemo, useState } from "react";
import PageMeta from "../components/common/PageMeta";
import Button from "../components/ui/button/Button";

interface AppointmentRow {
  _id: string;
  patientId: string;
  patientName?: string;
  patientEmail?: string;
  age?: number;
  gender?: string;
  problem?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  status?: string;
  meetLink?: string;
}

type TabKey = "requests" | "today" | "all";

export default function Appointments() {
  const [tab, setTab] = useState<TabKey>("requests");
  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(false);
  const token = useMemo(() => localStorage.getItem("accessToken"), []);
  const API_BASE = useMemo(() => import.meta.env.VITE_API_URL || "/api", []);

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      let url = `${API_BASE}/appointments`;
      const todayIso = new Date().toISOString().slice(0, 10);
      if (tab === "requests") url += `?status=pending`;
      else if (tab === "today") url += `?status=approved&from=${todayIso}&to=${todayIso}`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();
      setRows(json?.data || []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [tab]);

  const onApprove = async (id: string) => {
    const meetLink = window.prompt("Meet link (optional)", "");
    try {
      await fetch(`${API_BASE}/schedule/appointments/${id}/approve`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ meetLink }),
      });
      fetchData();
    } catch (e: any) {
      alert(e?.message || "Failed to approve");
    }
  };

  const onReject = async (id: string) => {
    const reason = window.prompt("Reject reason", "No availability");
    if (!reason) return;
    try {
      await fetch(`${API_BASE}/schedule/appointments/${id}/reject`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      fetchData();
    } catch (e: any) {
      alert(e?.message || "Failed to reject");
    }
  };

  return (
    <div className="p-5">
      <PageMeta title="Appointments" description="Manage requests and today's approved slots" />
      <h2 className="text-xl font-semibold mb-4">Appointments</h2>
      <div className="flex gap-2 mb-4">
        <button className={`px-4 py-2 rounded-full text-sm border ${tab==='requests'? 'bg-brand-500 text-white border-brand-500':'bg-white border-gray-200'}`} onClick={()=>setTab('requests')}>Requests</button>
        <button className={`px-4 py-2 rounded-full text-sm border ${tab==='today'? 'bg-brand-500 text-white border-brand-500':'bg-white border-gray-200'}`} onClick={()=>setTab('today')}>Today</button>
        <button className={`px-4 py-2 rounded-full text-sm border ${tab==='all'? 'bg-brand-500 text-white border-brand-500':'bg-white border-gray-200'}`} onClick={()=>setTab('all')}>All</button>
      </div>

      {loading ? <p className="text-sm text-gray-600">Loading...</p> : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left border-b">Patient</th>
                <th className="px-3 py-2 text-left border-b">Details</th>
                <th className="px-3 py-2 text-left border-b">Date</th>
                <th className="px-3 py-2 text-left border-b">Time</th>
                <th className="px-3 py-2 text-left border-b">Status</th>
                <th className="px-3 py-2 text-left border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r._id} className="odd:bg-white even:bg-gray-50">
                  <td className="px-3 py-2 border-b">{r.patientName || r.patientId}</td>
                  <td className="px-3 py-2 border-b">{[r.age?`${r.age}y`:null, r.gender, r.problem].filter(Boolean).join(' • ')}</td>
                  <td className="px-3 py-2 border-b">{r.date ? new Date(r.date).toLocaleDateString(): '—'}</td>
                  <td className="px-3 py-2 border-b">{r.startTime && r.endTime ? `${r.startTime}-${r.endTime}` : '—'}</td>
                  <td className="px-3 py-2 border-b">{r.status}</td>
                  <td className="px-3 py-2 border-b space-x-2">
                    {r.status==='pending' && (
                      <>
                        <Button size="sm" onClick={()=>onApprove(r._id)}>Approve</Button>
                        <Button size="sm" variant="outline" onClick={()=>onReject(r._id)}>Reject</Button>
                      </>
                    )}
                    {r.status==='approved' && r.meetLink && (
                      <a className="text-brand-600" href={r.meetLink} target="_blank" rel="noreferrer">Open Meet</a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length===0 && <p className="text-sm text-gray-600 mt-3">No appointments found.</p>}
        </div>
      )}
    </div>
  );
}

