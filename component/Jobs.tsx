import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

type Job = {
  id: string;
  title: string;
  company: string;
  skills: string[];
  salary: string;
  location: string;
  description: string;
  postedDate: string;
  endDate: string;
  score: Record<string, number>;
};

const Jobs: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");
  const [error,setError]=useState<string>("");


  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await axios.get<Job[]>("http://localhost:5000/Home");
        setJobs(res.data);
        setFilteredJobs(res.data);
      } catch (err) {
        console.error("Error fetching jobs:", err);
        setError("Failed to load jobs. Please try again later.");
      } finally {
      }
    };
    fetchJobs();
  }, []);

  useEffect(() => {
    let result = jobs.filter(
      (job) =>
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.company.toLowerCase().includes(search.toLowerCase()) ||
        job.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()))
    );

    setFilteredJobs(result);
  }, [search, jobs]);

  return (
    <div style={{ backgroundColor: "#FFFDF5" }}>
    <div className="container py-5" >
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
            onChange={(e)=>setSearch(e.target.value)}
            aria-label="Search jobs"
          />
      </div>
      <div className="row g-4">
                {filteredJobs.length === 0 ? (
                  <div className="col-12">
                    <div>No matching jobs found.</div>
                  </div>
                ) : (
                  filteredJobs.map((job) => (
                    <div className="col-12 col-md-6 col-lg-4" key={job.id}>
                      <div className="card h-100 shadow-sm">
                        <div className="card-body d-flex flex-column">
                          <h5 className="card-title">{job.title}</h5>
                          <h6 className="text-muted" style={{ fontSize: 14 }}>
                            {job.company}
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
                              <Link to={`/job/${job.id}`}>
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
