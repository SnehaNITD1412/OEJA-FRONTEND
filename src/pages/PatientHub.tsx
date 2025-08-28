import { useEffect, useMemo, useState } from "react";
import PageMeta from "../components/common/PageMeta";
import Button from "../components/ui/button/Button";
import Input from "../components/form/input/InputField";

type TabKey = "overview" | "reports" | "prescriptions" | "visits" | "feedback" | "ratings";

interface PatientSummary {
  id: string;
  name: string;
  age?: number;
  gender?: string;
  lastVisit?: string;
  isNew?: boolean;
}

export default function PatientHub() {
  const [patientId, setPatientId] = useState("");
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<PatientSummary | null>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [visits, setVisits] = useState<any[]>([]);
  const [feedbackFromDoctor, setFeedbackFromDoctor] = useState<any[]>([]);
  const [feedbackFromPatient, setFeedbackFromPatient] = useState<any[]>([]);

  const token = useMemo(() => localStorage.getItem("accessToken"), []);
  const API_BASE = useMemo(() => import.meta.env.VITE_API_URL || "/api", []);

  const search = async () => {
    if (!patientId.trim()) return;
    if (!token) {
      setError("Please sign in again");
      return;
    }
    setLoading(true);
    setError(null);
    setSummary(null);
    setReports([]);
    setPrescriptions([]);
    setVisits([]);
    setFeedbackFromDoctor([]);
    setFeedbackFromPatient([]);

    try {
      const res = await fetch(`${API_BASE}/patient-summary/${encodeURIComponent(patientId)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 404) {
        setError("Backend route /api/patient-summary/:id not found. Add it and restart server.");
        return;
      }
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }
      const json = await res.json();
      if (!json?.success) {
        throw new Error(json?.error || "Unknown error");
      }
      setSummary(json.data?.summary || null);
      setReports(json.data?.reports || []);
      setPrescriptions(json.data?.prescriptions || []);
      setVisits(json.data?.visits || []);
      setFeedbackFromDoctor(json.data?.feedbackFromDoctor || []);
      setFeedbackFromPatient(json.data?.feedbackFromPatient || []);
    } catch (e: any) {
      setError(e?.message || "Failed to fetch patient data");
    } finally {
      setLoading(false);
    }
  };

  const approveAppointment = async (id: string) => {
    const meetLink = window.prompt("Enter Meet link (optional)", "");
    if (meetLink === null) return;
    try {
      const res = await fetch(`${API_BASE}/schedule/appointments/${id}/approve`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ meetLink }),
      });
      if (!res.ok) throw new Error(await res.text());
      // Refresh visits quickly
      search();
    } catch (e: any) {
      alert(e?.message || "Failed to approve");
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Enter") search();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [patientId, token]);

  const TabButton = ({ k, label }: { k: TabKey; label: string }) => (
    <button
      onClick={() => setActiveTab(k)}
      className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
        activeTab === k
          ? "bg-brand-500 text-white border-brand-500"
          : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
      }`}
    >
      {label}
    </button>
  );

  const FeedbackTable = ({ title, rows }: { title: string; rows: any[] }) => (
    <div className="mb-6">
      <h4 className="font-semibold mb-2">{title}</h4>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-500">No entries.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left border-b">Date</th>
                <th className="px-3 py-2 text-left border-b">Direction</th>
                <th className="px-3 py-2 text-left border-b">Rating</th>
                <th className="px-3 py-2 text-left border-b">Comment</th>
                <th className="px-3 py-2 text-left border-b">ID</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((f: any) => (
                <tr key={f._id} className="odd:bg-white even:bg-gray-50">
                  <td className="px-3 py-2 border-b">{f.createdAt ? new Date(f.createdAt).toLocaleString() : "—"}</td>
                  <td className="px-3 py-2 border-b">{f.direction || f.from || "—"}</td>
                  <td className="px-3 py-2 border-b">{f.rating ?? "—"}</td>
                  <td className="px-3 py-2 border-b">{f.comment || "—"}</td>
                  <td className="px-3 py-2 border-b text-gray-500">{f._id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const ReportsTable = ({ rows }: { rows: any[] }) => (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-3 py-2 text-left border-b">Date</th>
            <th className="px-3 py-2 text-left border-b">Title</th>
            <th className="px-3 py-2 text-left border-b">Type</th>
            <th className="px-3 py-2 text-left border-b">File</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r: any) => (
            <tr key={r._id} className="odd:bg-white even:bg-gray-50">
              <td className="px-3 py-2 border-b">{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—"}</td>
              <td className="px-3 py-2 border-b">{r.title || "—"}</td>
              <td className="px-3 py-2 border-b">{r.type || "—"}</td>
              <td className="px-3 py-2 border-b">
                {r.fileUrl ? (
                  <a href={r.fileUrl} target="_blank" rel="noreferrer" className="text-brand-600">View</a>
                ) : (
                  "—"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const PrescriptionsTable = ({ rows }: { rows: any[] }) => (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-3 py-2 text-left border-b">Date</th>
            <th className="px-3 py-2 text-left border-b">Medicines</th>
            <th className="px-3 py-2 text-left border-b">Advice</th>
            <th className="px-3 py-2 text-left border-b">ID</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p: any) => (
            <tr key={p._id} className="odd:bg-white even:bg-gray-50">
              <td className="px-3 py-2 border-b">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}</td>
              <td className="px-3 py-2 border-b">{Array.isArray(p.medicines) ? p.medicines.length : 0}</td>
              <td className="px-3 py-2 border-b truncate max-w-[280px]" title={p.advice || ""}>{p.advice || "—"}</td>
              <td className="px-3 py-2 border-b text-gray-500">{p._id}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const VisitsTable = ({ rows }: { rows: any[] }) => (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-3 py-2 text-left border-b">Date</th>
            <th className="px-3 py-2 text-left border-b">Time</th>
            <th className="px-3 py-2 text-left border-b">Status</th>
            <th className="px-3 py-2 text-left border-b">Meet Link</th>
            <th className="px-3 py-2 text-left border-b">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((v: any) => (
            <tr key={v._id} className="odd:bg-white even:bg-gray-50">
              <td className="px-3 py-2 border-b">{v.date ? new Date(v.date).toLocaleDateString() : "—"}</td>
              <td className="px-3 py-2 border-b">{v.startTime && v.endTime ? `${v.startTime} - ${v.endTime}` : v.time || "—"}</td>
              <td className="px-3 py-2 border-b">{v.status || "—"}</td>
              <td className="px-3 py-2 border-b">
                {v.meetLink ? (
                  <a href={v.meetLink} target="_blank" rel="noreferrer" className="text-brand-600">Open</a>
                ) : (
                  "—"
                )}
              </td>
              <td className="px-3 py-2 border-b space-x-2">
                {v.status === "scheduled" && (
                  <button onClick={() => approveAppointment(v._id)} className="px-2 py-1 rounded bg-emerald-600 text-white">Approve</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <>
      <PageMeta title="Patient Hub" description="Find a patient by ID and view all data" />
      <div className="p-5">
        <h2 className="text-xl font-semibold mb-4">Patient Hub</h2>
        <div className="flex gap-3 items-end mb-6">
          <div className="w-64">
            <label className="block text-xs text-gray-500 mb-1">Patient ID</label>
            <Input
              type="text"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              placeholder="Enter Patient ID"
            />
          </div>
          <Button onClick={search} disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </Button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-sm whitespace-pre-line">
            {error}
          </div>
        )}

        {!summary && !loading && (
          <div className="text-gray-500 text-sm">Enter a Patient ID to load data.</div>
        )}

        {summary && (
          <div className="mb-6 p-4 border border-gray-200 rounded-xl bg-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">{summary.name}</h3>
                <p className="text-sm text-gray-600">
                  ID: {summary.id}
                  {summary.gender ? ` • ${summary.gender}` : ""}
                  {summary.age ? ` • ${summary.age} yrs` : ""}
                  {summary.lastVisit ? ` • Last visit: ${summary.lastVisit}` : ""}
                </p>
              </div>
              <div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${summary.isNew ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                  {summary.isNew ? "New Patient" : "Regular Patient"}
                </span>
              </div>
            </div>
          </div>
        )}

        {summary && (
          <div>
            <div className="flex flex-wrap gap-2 mb-4">
              <TabButton k="overview" label="Overview" />
              <TabButton k="reports" label={`Reports (${reports.length})`} />
              <TabButton k="prescriptions" label={`Prescriptions (${prescriptions.length})`} />
              <TabButton k="visits" label={`Visits (${visits.length})`} />
              <TabButton k="feedback" label={`Feedback (Doctor: ${feedbackFromDoctor.length} • Patient: ${feedbackFromPatient.length})`} />
              <TabButton k="ratings" label="Ratings" />
            </div>

            <div className="p-4 border border-gray-200 rounded-xl bg-white">
              {activeTab === "overview" && (
                <div className="text-sm text-gray-700">
                  <p>Quick summary for the patient will appear here.</p>
                </div>
              )}
              {activeTab === "reports" && (
                reports.length ? <ReportsTable rows={reports} /> : <p className="text-sm text-gray-700">No reports found.</p>
              )}
              {activeTab === "prescriptions" && (
                prescriptions.length ? <PrescriptionsTable rows={prescriptions} /> : <p className="text-sm text-gray-700">No prescriptions found.</p>
              )}
              {activeTab === "visits" && (
                visits.length ? <VisitsTable rows={visits} /> : <p className="text-sm text-gray-700">No visits found.</p>
              )}
              {activeTab === "feedback" && (
                <div className="text-sm text-gray-700 space-y-6">
                  <FeedbackTable title="Doctor → Patient" rows={feedbackFromDoctor} />
                  <FeedbackTable title="Patient → Doctor" rows={feedbackFromPatient} />
                </div>
              )}
              {activeTab === "ratings" && (
                <div className="text-sm text-gray-700">
                  <p>Ratings UI will go here.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
