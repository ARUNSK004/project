import React, { useEffect, useState } from "react";
import axios from "axios";

const BG = "#FFFDF5";
const PRIMARY = "#FF5C35";

type AppWithJobUser = {
  _id: string;
  job?: { _id?: string; title?: string };
  user?: { _id?: string; fullname?: string };
  appliedAt?: string;
  interviewdatatime?: string;
  status?: string;
};

type DashboardResponse = {
  totalPost: number;
  activePost: number;
  interviewSchedule: AppWithJobUser[];
  oneDayApplications: number;
};

export default function EmployerDashboard() {
  const [stats, setStats] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


    var userdata:any=localStorage.getItem("user")      

    userdata=JSON.parse(userdata)
    const token = localStorage.getItem("token");
  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);

      try {

        const res = await axios.get<DashboardResponse>(`http://localhost:5000/api/v1/employer-dashboard`,{
  headers: { Authorization: `Bearer ${token}` }
});
        setStats(res.data ?? null);
      } catch (err: any) {
        console.error("Failed to load dashboard stats:", err);
        setError(err?.response?.data?.message ?? err?.message ?? "Failed to load dashboard stats");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [userdata.email]);

  const formatDateTime = (iso?: string) => {
    if (!iso) return "—";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "Invalid date";
    return d.toLocaleString();
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: BG, minHeight: "40vh" }} className="py-5">
        <div className="container text-center">
          <div className="spinner-border" role="status" style={{ color: PRIMARY }} />
          <div className="mt-2 text-muted">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ backgroundColor: BG, minHeight: "40vh" }} className="py-5">
        <div className="container">
          <div className="alert alert-danger">{error}</div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div style={{ backgroundColor: BG, minHeight: "40vh" }} className="py-5">
        <div className="container text-center">
          <div className="text-muted">No data available.</div>
        </div>
      </div>
    );
  }

  const { totalPost, activePost, oneDayApplications, interviewSchedule } = stats;

  return (
    <div style={{ backgroundColor: BG, minHeight: "100vh", padding: 24 }}>
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 style={{ color: PRIMARY, margin: 0 }}>Welcome back, Boss....</h2>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 14, color: "#666" }}>Total posts</div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{totalPost ?? 0}</div>
          </div>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card p-3">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 56, height: 56, borderRadius: 8, background: "#FFF7F4", display: "flex", alignItems: "center", justifyContent: "center", color: PRIMARY }}>
                  <i className="bi bi-briefcase" />
                </div>
                <div>
                  <div className="text-muted small">Total Posts</div>
                  <div style={{ fontWeight: 700, fontSize: 20 }}>{totalPost ?? 0}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card p-3">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 56, height: 56, borderRadius: 8, background: "#FFF7F4", display: "flex", alignItems: "center", justifyContent: "center", color: PRIMARY }}>
                  <i className="bi bi-activity" />
                </div>
                <div>
                  <div className="text-muted small">Active Posts</div>
                  <div style={{ fontWeight: 700, fontSize: 20 }}>{activePost ?? 0}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card p-3">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 56, height: 56, borderRadius: 8, background: "#FFF7F4", display: "flex", alignItems: "center", justifyContent: "center", color: PRIMARY }}>
                  <i className="bi bi-envelope" />
                </div>
                <div>
                  <div className="text-muted small">Applications (24h)</div>
                  <div style={{ fontWeight: 700, fontSize: 20 }}>{oneDayApplications ?? 0}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card shadow-sm">
          <div className="card-header d-flex justify-content-between align-items-center">
            <strong>Interview Schedule</strong>
            <small className="text-muted">{interviewSchedule?.length ?? 0} upcoming</small>
          </div>

          <div className="card-body p-0">
            {(!interviewSchedule || interviewSchedule.length === 0) ? (
              <div className="p-4 text-muted">No interviews scheduled.</div>
            ) : (
              <div className="list-group list-group-flush">
                {interviewSchedule.map((app) => (
                  <div key={app._id} className="list-group-item d-flex justify-content-between align-items-start">
                    <div>
                      <div style={{ fontWeight: 700 }}>{app.user?.fullname ?? "Candidate"}</div>
                      <div className="small text-muted">{app.job?.title ?? "—"}</div>
                    </div>

                    <div style={{ marginLeft: 12 }}>
                      <span >{formatDate(app.interviewdatatime ?? app.appliedAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  function formatDate(iso?: string) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "Invalid date";
    return d.toLocaleString();
  }
}
