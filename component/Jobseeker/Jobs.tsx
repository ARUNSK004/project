import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

type RawJobFromServer = {
  _id: string;
  title?: string;
  company?: any; // string or { _id, fullname }
  skills?: string[];
  salary?: string;
  location?: string;
  description?: string;
  postedDate?: string;
  endDate?: string;
  score?: Record<string, number>;
};

type Job = {
  _id: string;
  title: string;
  companyName: string;   // normalized company name (string)
  skills: string[];
  salary: string;
  location: string;
  description: string;
  postedDate?: string;
  endDate?: string;
  score?: Record<string, number>;
};

const Jobs: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string>("");

  // helper to normalize company value to a string
  function extractCompanyName(company: any): string {
    if (!company) return "";
    if (typeof company === "string") return company;
    if (typeof company === "object") {
      // prefer fullname, fallback to name or _id
      return company.fullname ?? company.name ?? String(company._id ?? "");
    }
    return String(company);
  }

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await axios.get<RawJobFromServer[]>("http://localhost:5000/api/v1/jobs");
        const raw = Array.isArray(res.data) ? res.data : [];

        const normalized: Job[] = raw.map((r) => ({
          _id: String(r._id ?? ""),
          title: r.title ?? "Untitled",
          companyName: extractCompanyName(r.company),
          skills: Array.isArray(r.skills) ? r.skills : [],
          salary: r.salary ?? "",
          location: r.location ?? "",
          description: r.description ?? "",
          postedDate: r.postedDate,
          endDate: r.endDate,
          score: r.score,
        }));

        setJobs(normalized);
        setFilteredJobs(normalized);
      } catch (err) {
        console.error("Error fetching jobs:", err);
        setError("Failed to load jobs. Please try again later.");
        setJobs([]);
        setFilteredJobs([]);
      }
    };
    fetchJobs();
  }, []);

  useEffect(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      setFilteredJobs(jobs);
      return;
    }

    const result = jobs.filter((job) =>
      job.title.toLowerCase().includes(q) ||
      job.companyName.toLowerCase().includes(q) ||
      job.skills.some((s) => s.toLowerCase().includes(q))
    );

    setFilteredJobs(result);
  }, [search, jobs]);

  return (
    <div style={{ backgroundColor: "#FFFDF5" }}>
      <div className="container py-5">
        <div className="text-center mb-4">
          <h2 className="fw-bold" style={{ color: "#FF5C35" }}>
            Featured Opportunities
          </h2>
          <p className="text-muted">Find your next dream job</p>
        </div>

        <div className="d-flex flex-wrap gap-3 justify-content-center mb-4">
          <input
            type="text"
            className="form-control form-control-lg rounded-start-pill rounded-end-pill shadow-sm"
            style={{ maxWidth: "450px" }}
            placeholder="Search for skill / job title / company name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search jobs"
          />
        </div>

        {error && (
          <div className="alert alert-danger text-center">
            {error}
          </div>
        )}

        <div className="row g-4">
          {filteredJobs.length === 0 ? (
            <div className="col-12">
              <div>No matching jobs found.</div>
            </div>
          ) : (
            filteredJobs.map((job) => (
              <div className="col-12 col-md-6 col-lg-4" key={job._id}>
                <div className="card h-100 shadow-sm">
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{job.title}</h5>
                    <h6 className="text-muted" style={{ fontSize: 14 }}>
                      {job.companyName}
                    </h6>

                    <p className="mt-2 mb-1" style={{ fontWeight: 700, color: "#0ca02c" }}>
                      {job.salary}
                    </p>

                    <div className="mb-3" style={{ fontSize: 13 }}>
                      <strong>Skills:</strong> {job.skills.join(", ")}
                    </div>

                    <p className="text-muted small flex-grow-1">{job.description}</p>

                    <div className="d-flex align-items-center mt-3">
                      <div className="text-muted small">{job.location}</div>

                      <div className="ms-auto">
                        <Link to={`/job/${job._id}`}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{
                              backgroundColor: "#FF5C35",
                              color: "#fff",
                              paddingLeft: "14px",
                              paddingRight: "14px",
                              borderRadius: "6px",
                            }}
                          >
                            Apply
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Jobs;
