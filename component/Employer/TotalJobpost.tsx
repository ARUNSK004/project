import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const BG = "#FFFDF5";
const PROJECT_ORANGE = "#FF5C35";

type JobItem = {
  _id: string;
  title: string;
  salary?: string;
  skills?: string[];
  postedDate?: string;
  endDate?: string;
};

export default function TotalPostedJobs() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // employer identity (you store this when employer logs in)
      var userdata:any=localStorage.getItem("user")      

    userdata=JSON.parse(userdata)
const token = localStorage.getItem("token");
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setError(null);
      try {
        // change the URL to match your backend (this expects an endpoint that returns employer's jobs)
        const res = await axios.get<JobItem[]>(`http://localhost:5000/api/v1/totaljobs`,{
  headers: { Authorization: `Bearer ${token}` }
});
        setJobs(Array.isArray(res.data) ? res.data : []);
      } catch (err: any) {
        console.error("Failed to fetch jobs", err);
        setError(err?.response?.data?.message ?? err?.message ?? "Failed to load jobs");
      } finally {
        setLoading(false);
      }
    };

    if (userdata.email) fetchJobs();
    else {
      setLoading(false);
      setError("Employer not identified. Please log in.");
    }
  }, [userdata.email]);

  // Compare dates ignoring time (treats same calendar date as equal)
  const isActiveByDateOnly = (endDate?: string) => {
    if (!endDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ed = new Date(endDate);
    ed.setHours(0, 0, 0, 0);
    return ed >= today;
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: BG, minHeight: "50vh" }} className="py-4">
        <div className="container text-center">
          <div className="spinner-border" role="status" style={{ color: PROJECT_ORANGE }} />
          <div className="mt-2 text-muted">Loading jobs...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: BG, minHeight: "100vh", padding: 20 }}>
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 style={{ color: PROJECT_ORANGE, margin: 0 }}>Total Posted Jobs</h3>
            <div className="text-muted small">{jobs.length} job{jobs.length !== 1 ? "s" : ""} posted</div>
          </div>
          <div>
            <Link to="/post-job" className="btn btn" style={{ backgroundColor: PROJECT_ORANGE, color: "#fff" }}>
              Post a Job
            </Link>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {jobs.length === 0 ? (
          <div className="card p-4 text-center">No jobs posted yet.</div>
        ) : (
          <div className="row g-3">
            {jobs.map((job) => {
              const active = isActiveByDateOnly(job.endDate);
              return (
                <div className="col-12 col-md-6" key={job._id}>
                  <div className="card h-100 shadow-sm">
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex justify-content-between">
                        <h5 style={{ margin: 0 }}>{job.title}</h5>
                        <span
                          className={`badge ${active ? "bg-success" : "bg-secondary"}`}
                          style={{ height: 28, alignSelf: "start" }}
                        >
                          {active ? "Active" : "Closed"}
                        </span>
                      </div>

                      <div className="text-muted small mt-2">{job.salary ?? "Salary not specified"}</div>

                      <div className="mt-3" style={{ fontSize: 13 }}>
                        <strong>Skills:</strong> {job.skills && job.skills.length ? job.skills.join(", ") : "Not specified"}
                      </div>

                      <div className="mt-3 d-flex justify-content-between align-items-center">
                        <div className="small text-muted">
                          <div>Ends: {job.endDate ? new Date(job.endDate).toLocaleDateString() : "—"}</div>
                          <div>Posted: {job.postedDate ? new Date(job.postedDate).toLocaleDateString() : "—"}</div>
                        </div>

                        <div>
                          <Link to={`/postuser/${job._id}`} className="btn btn-sm" style={{ backgroundColor: PROJECT_ORANGE, color: "#fff" }}>
                            View Details
                          </Link>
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
  );
}
