import React, { useEffect, useState } from "react";
import axios from "axios";

const BG = "#FFFDF5";
const PRIMARY = "#FF5C35";

type AppRow = {
  _id: string;
  job: { _id: string; title?: string };
  user: { _id: string; fullname?: string };
  status?: string;
  interviewdatatime?: string | null;
};

export default function InterviewScheduler() {
  const [rows, setRows] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [datetimeValues, setDatetimeValues] = useState<Record<string, string>>({});

  // ✅ Fetch interview candidates
  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const res = await axios.get<AppRow[]>(
        "http://localhost:5000/api/v1/interview-candidates"
      );
      const data = Array.isArray(res.data) ? res.data : [];
      setRows(data);

      const init: Record<string, string> = {};
      data.forEach((r) => {
        if (r.interviewdatatime) {
          const d = new Date(r.interviewdatatime);
          if (!isNaN(d.getTime())) {
            const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 16);
            init[r._id] = local;
          }
        }
      });
      setDatetimeValues(init);
    } catch (err: any) {
      console.error("Error fetching candidates:", err);
      setError(err?.message || "Failed to fetch candidates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  // ✅ Schedule interview and then re-fetch data
  const scheduleInterview = async (id: string) => {
    const localVal = datetimeValues[id];
    if (!localVal) return;

    const iso = new Date(localVal).toISOString();

    try {
      await axios.put(
        `http://localhost:5000/api/v1/applicationinterviewschedule/${id}`,
        { interviewdatatime: iso, status: "Interview scheduled" }
      );

      // Re-fetch list after scheduling
      await fetchCandidates();
    } catch (err) {
      console.error("Error scheduling interview:", err);
    }
  };

  if (loading) {
    return (
      <div style={{ background: BG, minHeight: "40vh" }} className="py-4 text-center">
        <div className="spinner-border" role="status" style={{ color: PRIMARY }} />
        <div className="mt-2 text-muted">Loading candidates...</div>
      </div>
    );
  }

function handlechange(id:any,e:any){
  setDatetimeValues({...datetimeValues,[id]:e.target.value})
  let today=new Date()
  let checkdate=new Date(e.target.value)
  if(today>checkdate){
    setError("interview date should greather or equal to today")
  }
  else{
    setError("")
  }

}

  return (
    <div style={{ background: BG, minHeight: "100vh", padding: 20 }}>
      <div className="container">
        <h4 style={{ color: PRIMARY, marginBottom: 20 }}>Interview Scheduler</h4>

        {error && <div className="alert alert-danger">{error}</div>}

        {rows.length === 0 ? (
          <div className="card p-4 text-center text-muted">
            No candidates available for scheduling.
          </div>
        ) : (
          <div className="list-group">
            {rows.map((r) => (
              <div
                key={r._id}
                className="list-group-item d-flex flex-column flex-md-row align-items-start justify-content-between"
              >
                <div>
                  <div style={{ fontWeight: 700 }}>{r.user?.fullname ?? "Candidate"}</div>
                  <div className="small text-muted">{r.job?.title ?? "Job"}</div>
                  <div className="small mt-1">
                    Status: <strong>{r.status ?? "Applied"}</strong>
                  </div>

                  {r.interviewdatatime && (
                    <div className="small mt-1 text-success">
                      Scheduled:{" "}
                      {new Date(r.interviewdatatime).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </div>
                  )}
                </div>

                {!r.interviewdatatime && (
                  <div className="d-flex gap-2 align-items-center mt-3 mt-md-0">
                    <input
                      type="datetime-local"
                      className="form-control form-control-sm"
                      style={{ maxWidth: 220 }}
                      value={datetimeValues[r._id] ?? ""}
                      onChange={(e) => handlechange(r._id,e)
                        // setDatetimeValues((p) => ({ ...p, [r._id]: e.target.value }))
                      }
                    />
                    {error && error}
                    <button
                      className="btn btn-sm"
                      style={{ backgroundColor: PRIMARY, color: "#fff" }}
                      onClick={() => scheduleInterview(r._id)}
                      disabled={error!==""}
                    >
                      Schedule
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
