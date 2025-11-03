import React, { useEffect, useMemo, useState } from "react";
import axios, { all } from "axios";
import { Link, useParams } from "react-router-dom";

const PROJECT_ORANGE = "#FF5C35";

type Company = {
  _id: string;
  fullname: string;
  companyicon?: string;
  description?: string;
  industry?: string;
};

type Job = {
  _id: string;
  title: string;
  company: string;
  skills: string[];
  salary?: string;
  location?: string;
  description?: string;
  postedDate?: string;
  endDate?: string;
  score?: Record<string, number>;
};

const Visitcompany: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [companyJobs, setCompanyJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAll = async () => {
      setError(null);

      try {
        const companyRes = await axios.get<Company>(`http://localhost:5000/api/v1/getonecompany/${id}`)
        const companyData = companyRes.data;
        setCompany(companyData);
        const jobsRes = await axios.get<Job[]>(`http://localhost:5000/api/v1/getcompanyjobs/${id}`)
        const allJobs = jobsRes.data;
        console.log(allJobs)
        setCompanyJobs(allJobs);
      } catch (err) {
        console.error(err);
        setError("Failed to load company or jobs.");
      }
    };
    fetchAll();
  }, [id]);


  if (!company) {
    return (
      <div className="container py-5" style={{ backgroundColor: "#FFFDF5", minHeight: "60vh" }}>
        <div className="alert alert-danger">{error ?? "Company not found."}</div>
        <Link to="/companies" className="btn btn-outline-secondary">
          Back to companies
        </Link>
      </div>
    );
  }
  function FileCard(filename :string) {
  return `http://localhost:5000/uploads/${encodeURIComponent(filename)}`;}
  return (
    <div style={{ backgroundColor: "#FFFDF5", minHeight: "100vh", paddingBottom: 40 }}>
      <div className="container py-5">
        <div className="card mb-4 shadow-sm border-0">
          <div className="card-body d-flex gap-4 align-items-center">
            <div style={{ width: 120, height: 120, flexShrink: 0 }}>
              {company.companyicon ? (
                <img
                  src={FileCard(company.companyicon)}
                  alt={company.fullname}
                  style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 12 }}
                />
              ) : (
                <div
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: 12,
                    backgroundColor: "#FFF2F0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: PROJECT_ORANGE,
                    fontWeight: 800,
                    fontSize: 28,
                  }}
                >
                  {company.fullname?.charAt(0)?.toUpperCase() ?? "C"}
                </div>
              )}
            </div>

            <div className="flex-grow-1">
              <h2 style={{ marginBottom: 6 }}>{company.fullname}</h2>
              <p className="text-muted mb-0" style={{ maxWidth: 900 }}>{company.description}</p>
            </div>
          </div>
        </div>
        
        <div className="mb-3 d-flex justify-content-between align-items-center">
          <h4 className="mb-0">Open roles ({companyJobs.length})</h4>
          <div className="text-muted small">Showing jobs posted for {company.fullname}</div>
        </div>

        <div className="row g-4">
          {companyJobs.length === 0 ? (
            <div className="col-12">
              <div className="alert alert-info">No active job posts for this company.</div>
            </div>
          ) : (
            companyJobs.map((job) => (
              <div className="col-12 col-md-6 col-lg-4" key={job._id}>
                <div className="card h-100 shadow-sm">
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{job.title}</h5>
                    <h6 className="text-muted" style={{ fontSize: 13 }}>
                      {job.company}
                    </h6>

                    <p className="mt-2 mb-1" style={{ fontWeight: 700, color: "#0ca02c" }}>
                      {job.salary}
                    </p>

                    <div className="mb-3" style={{ fontSize: 13 }}>
                      <strong>Skills:</strong> {job.skills?.join(", ")}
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
                              backgroundColor: PROJECT_ORANGE,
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

export default Visitcompany;
