import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PageMeta from "../components/common/PageMeta";
import Button from "../components/ui/button/Button";
import Input from "../components/form/input/InputField";

type TabKey = "overview" | "reports" | "prescriptions" | "visits" | "feedback";

interface PatientSummary {
  id: string;
  name: string;
  age?: number;
  gender?: string;
  lastVisit?: string;
  isNew?: boolean;
}

export default function PatientHub() {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const initialPatientId = searchParams.get("id") || "";
  const initialTab = (searchParams.get("tab") as TabKey) || "overview";
  const [patientId, setPatientId] = useState(initialPatientId);
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<PatientSummary | null>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [visits, setVisits] = useState<any[]>([]);
  const [feedbackFromDoctor, setFeedbackFromDoctor] = useState<any[]>([]);
  const [feedbackFromPatient, setFeedbackFromPatient] = useState<any[]>([]);
  const [newFeedback, setNewFeedback] = useState({ rating: 5, comment: "" });
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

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
      const params = new URLSearchParams({ id: patientId, tab: activeTab });
      navigate({ pathname: "/patient-hub", search: params.toString() }, { replace: true });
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

  // Auto-load if URL contained id
  useEffect(() => {
    if (initialPatientId) {
      // Ensure state reflects URL and fetch
      setPatientId(initialPatientId);
      setActiveTab(initialTab);
      search();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      onClick={() => {
        setActiveTab(k);
        const params = new URLSearchParams({ id: patientId, tab: k });
        navigate({ pathname: "/patient-hub", search: params.toString() }, { replace: true });
      }}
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
          </tr>
        </thead>
        <tbody>
          {rows.map((p: any) => (
            <>
              <tr key={p._id} className="odd:bg-white even:bg-gray-50">
                <td className="px-3 py-2 border-b align-top">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}</td>
                <td className="px-3 py-2 border-b align-top">{Array.isArray(p.medicines) ? p.medicines.length : 0}</td>
                <td className="px-3 py-2 border-b align-top truncate max-w-[280px]" title={p.advice || ""}>{p.advice || "—"}</td>
              </tr>
              <tr className="bg-white">
                <td className="px-0 py-0 border-b" colSpan={3}>
                  <div className="p-3">
                    <div className="overflow-x-auto border border-gray-200 rounded-md">
                      <table className="min-w-full text-xs">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-3 py-2 text-left border-b">Name</th>
                            <th className="px-3 py-2 text-left border-b">Dosage (mg)</th>
                            <th className="px-3 py-2 text-left border-b">Dose (tablets)</th>
                            <th className="px-3 py-2 text-left border-b">Timings</th>
                            <th className="px-3 py-2 text-left border-b">Days</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(p.medicines || []).map((m: any, idx: number) => (
                            <tr key={`${p._id}-${idx}`} className="odd:bg-white even:bg-gray-50">
                              <td className="px-3 py-2 border-b">{m.name || '—'}</td>
                              <td className="px-3 py-2 border-b">{m.dosageMg ?? '—'}</td>
                              <td className="px-3 py-2 border-b">{m.dose ?? '—'}</td>
                              <td className="px-3 py-2 border-b">
                                {m?.timings ? (
                                  <span className="space-x-1">
                                    {m.timings.morning && <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">Morning</span>}
                                    {m.timings.afternoon && <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700">Afternoon</span>}
                                    {m.timings.night && <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">Night</span>}
                                  </span>
                                ) : '—'}
                              </td>
                              <td className="px-3 py-2 border-b">{m.days ?? '—'}</td>
                            </tr>
                          ))}
                          {(!p.medicines || p.medicines.length === 0) && (
                            <tr>
                              <td className="px-3 py-2 text-gray-500" colSpan={5}>No medicines recorded</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </td>
              </tr>
            </>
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

  // No inline form needed here per requirement; only show saved prescription details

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
              
            </div>

            <div className="p-4 border border-gray-200 rounded-xl bg-white">
              {activeTab === "overview" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 border border-gray-200 rounded-xl bg-white">
                    <h4 className="font-semibold mb-2">Patient info</h4>
                    <p><span className="text-gray-500">Name:</span> {summary?.name || '—'}</p>
                    <p><span className="text-gray-500">ID:</span> {summary?.id || '—'}</p>
                    <p><span className="text-gray-500">Gender:</span> {summary?.gender || '—'}</p>
                    <p><span className="text-gray-500">Age:</span> {summary?.age ?? '—'}</p>
                    <p><span className="text-gray-500">Last visit:</span> {summary?.lastVisit || '—'}</p>
                  </div>

                  <div className="p-4 border border-gray-200 rounded-xl bg-white">
                    <h4 className="font-semibold mb-2">Quick stats</h4>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="text-center p-3 rounded-lg bg-gray-50">
                        <div className="text-lg font-semibold">{visits.length}</div>
                        <div className="text-gray-500">Visits</div>
                      </div>
                      <div className="text-center p-3 rounded-lg bg-gray-50">
                        <div className="text-lg font-semibold">{reports.length}</div>
                        <div className="text-gray-500">Reports</div>
                      </div>
                      <div className="text-center p-3 rounded-lg bg-gray-50">
                        <div className="text-lg font-semibold">{prescriptions.length}</div>
                        <div className="text-gray-500">Prescriptions</div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border border-gray-200 rounded-xl bg-white md:col-span-2">
                    <h4 className="font-semibold mb-2">Latest prescription</h4>
                    {prescriptions.length ? (
                      <div>
                        <p className="mb-2"><span className="text-gray-500">Date:</span> {prescriptions[0].createdAt ? new Date(prescriptions[0].createdAt).toLocaleDateString() : '—'}</p>
                        <div className="overflow-x-auto border border-gray-200 rounded-md">
                          <table className="min-w-full text-xs">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-3 py-2 text-left border-b">Name</th>
                                <th className="px-3 py-2 text-left border-b">Dosage (mg)</th>
                                <th className="px-3 py-2 text-left border-b">Dose</th>
                                <th className="px-3 py-2 text-left border-b">Timings</th>
                                <th className="px-3 py-2 text-left border-b">Days</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(prescriptions[0].medicines || []).map((m:any, i:number) => (
                                <tr key={i} className="odd:bg-white even:bg-gray-50">
                                  <td className="px-3 py-2 border-b">{m.name || '—'}</td>
                                  <td className="px-3 py-2 border-b">{m.dosageMg ?? '—'}</td>
                                  <td className="px-3 py-2 border-b">{m.dose ?? '—'}</td>
                                  <td className="px-3 py-2 border-b">
                                    {m?.timings ? (
                                      <span className="space-x-1">
                                        {m.timings.morning && <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">Morning</span>}
                                        {m.timings.afternoon && <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700">Afternoon</span>}
                                        {m.timings.night && <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">Night</span>}
                                      </span>
                                    ) : '—'}
                                  </td>
                                  <td className="px-3 py-2 border-b">{m.days ?? '—'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        {prescriptions[0].advice && (
                          <p className="mt-2"><span className="text-gray-500">Advice:</span> {prescriptions[0].advice}</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-600">No prescriptions yet.</p>
                    )}
                  </div>

                  <div className="p-4 border border-gray-200 rounded-xl bg-white">
                    <h4 className="font-semibold mb-2">Recent reports</h4>
                    {reports.length ? (
                      <ul className="list-disc ml-5 space-y-1">
                        {reports.slice(0,2).map((r:any)=> (
                          <li key={r._id}><a className="text-brand-600" href={r.fileUrl} target="_blank" rel="noreferrer">{r.title || 'Report'}</a></li>
                        ))}
                      </ul>
                    ) : <p className="text-gray-600">No reports</p>}
                  </div>

                  <div className="p-4 border border-gray-200 rounded-xl bg-white">
                    <h4 className="font-semibold mb-2">Quick actions</h4>
                    <div className="flex flex-wrap gap-2">
                      <a className="px-3 py-2 rounded bg-brand-500 text-white" href={`/consultation`}>Start Consultation</a>
                      <a className="px-3 py-2 rounded bg-gray-100 text-gray-800" href={`/inbox`}>Open Inbox</a>
                      <a className="px-3 py-2 rounded bg-gray-100 text-gray-800" href={`/appointments`}>Schedule Visit</a>
                    </div>
                  </div>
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
              
            </div>
          </div>
        )}
      </div>
    </>
  );
}
