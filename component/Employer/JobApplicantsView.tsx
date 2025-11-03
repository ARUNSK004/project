import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";

const BG = "#FFFDF5";
const PRIMARY = "#FF5C35";

type ApplicantUser = {
  _id?: string;
  fullname?: string;
  skills?: string[];
  resume?: string;
  linkedin?: string;
  github?: string;
};

type ApplicationItem = {
  _id: string;
  status?: string;
  user?: ApplicantUser;
};

type JobResponse = {
  _id: string;
  title?: string;
  postedDate?: string;
  endDate?: string;
  application?: ApplicationItem[];
};

export default function JobApplicantsView() {
  const { id } = useParams<{ id: string }>();
  const [jobTitle, setJobTitle] = useState<string>("");
  const [postedDate, setPostedDate] = useState<string | undefined>(undefined);
  const [endDate, setEndDate] = useState<string | undefined>(undefined);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("Job id missing");
      setLoading(false);
      return;
    }

    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get<JobResponse>(
          `http://localhost:5000/api/v1/applicationjobuserdetails/${encodeURIComponent(id)}`,
          { headers: { "Cache-Control": "no-cache" } }
        );
        const data = res.data as JobResponse;

        setJobTitle(data.title ?? "");
        setPostedDate(data.postedDate);
        setEndDate(data.endDate);
        setApplications(Array.isArray(data.application) ? data.application : []);
      } catch (err: any) {
        console.error("Failed to fetch job details", err);
        setError(err?.response?.data?.message ?? err?.message ?? "Failed to fetch job details");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  // Decide next status when Approve clicked
  const getNextApproveStatus = (current?: string) => {
    if (!current || current === "Applied") return "Interview Process";
    if (current === "Interview over") return "Hired";
    // for Hired/Rejected or unknown, don't change
    return current ?? "Applied";
  };

  const updateStatus = async (applicationId: string, newStatus: string) => {
    try {
      await axios.put(`http://localhost:5000/api/v1/application/${encodeURIComponent(applicationId)}`, { status: newStatus });
      setApplications((prev) => prev.map((a) => (a._id === applicationId ? { ...a, status: newStatus } : a)));
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  // Approve button handler: compute next status and call update
  const handleApprove = (app: ApplicationItem) => {
    const next = getNextApproveStatus(app.status);
    if (!next || next === app.status) return; // nothing to do
    updateStatus(app._id, next);
  };

  const handleReject = (app: ApplicationItem) => {
    if (app.status === "Rejected") return; // already rejected
    updateStatus(app._id, "Rejected");
  };

  function resumeUrl(resume?: string) {
    if (!resume) return null;
    return `http://localhost:5000/uploads/${encodeURIComponent(resume)}`;
  }

  if (loading) {
    return (
      <div style={{ background: BG, minHeight: "50vh" }} className="py-4">
        <div className="container text-center">
          <div className="spinner-border" role="status" style={{ color: PRIMARY }} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ background: BG, minHeight: "50vh" }} className="py-4">
        <div className="container">
          <div className="alert alert-danger">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: BG, minHeight: "100vh", padding: 20 }}>
      <div className="container">
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h3 style={{ color: PRIMARY, margin: 0 }}>{jobTitle}</h3>
            <div className="text-muted small">
              Posted: {postedDate ? new Date(postedDate).toLocaleDateString() : "—"} • Ends: {endDate ? new Date(endDate).toLocaleDateString() : "—"}
            </div>
          </div>
          <div>
            <Link to="/employee-dashboard" className="btn" style={{ backgroundColor: PRIMARY, color: "#fff" }}>
              Back to Dashboard
            </Link>
          </div>
        </div>

        <div>
          {applications.length === 0 ? (
            <div className="card p-4 text-center text-muted">No applications yet</div>
          ) : (
            <div className="row g-3">
              {applications.map((app) => {
                const status = app.status ?? "Applied";
                const approveDisabled = status === "Hired" || status === "Rejected";
                return (
                  <div key={app._id} className="col-12">
                    <div className="card shadow-sm">
                      <div className="card-body d-flex flex-column flex-md-row justify-content-between">
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700 }}>{app.user?.fullname ?? "Candidate"}</div>
                          <div className="small text-muted mt-1">{(app.user?.skills || []).join(", ")}</div>

                          <div className="mt-2">
                            {app.user?.resume ? (
                              <a href={resumeUrl(app.user.resume) ?? "#"} target="_blank" rel="noreferrer">View Resume</a>
                            ) : (
                              <span className="text-muted">No resume</span>
                            )}
                          </div>

                          <div className="mt-2">
                            {app.user?.linkedin ? (
                              <a href={app.user.linkedin} target="_blank" rel="noreferrer" className="me-3">LinkedIn</a>
                            ) : null}
                            {app.user?.github ? (
                              <a href={app.user.github} target="_blank" rel="noreferrer">GitHub</a>
                            ) : null}
                          </div>
                        </div>

                        <div className="text-md-end mt-3 mt-md-0">
                          <div className="mb-2">
                            <span
                              className={`badge ${
                                status === "Applied" ? "bg-warning text-dark"
                                  : status === "Interview Process" ? "bg-info text-dark"
                                   : status === "Interview over" ? "bg-secondary"
                                  : status === "Hired" ? "bg-success"
                                  : status === "Rejected" ? "bg-danger"
                                  : "bg-secondary"
                              }`}
                            >
                              {status}
                            </span>
                          </div>

                          <div className="d-flex justify-content-end gap-2">
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => handleApprove(app)}
                              disabled={approveDisabled}
                            >
                              Approve
                            </button>

                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleReject(app)}
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
