import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

type Job = {
  id: string;
  title: string;
  company: string; // company fullname
  description: string;
  skills: string[];
  location: string;
  salary: string;
  score?: Record<string, number>;
};

const JobSeekerDashboard: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");

  // read user safely from localStorage
  let userdata: any = null;
  try {
    const raw = localStorage.getItem("user");
    userdata = raw ? JSON.parse(raw) : null;
  } catch (e) {
    userdata = null;
  }
const token = localStorage.getItem("token");
  useEffect(() => {
    const fetchData = async () => {
      if (!userdata?.email) {
        console.warn("No user email found in localStorage");
        return;
      }

      try {
        const jobRes = await axios.get(`http://localhost:5000/api/v1/dashboardjob`,{
  headers: { Authorization: `Bearer ${token}` }});
        const arr = Array.isArray(jobRes.data) ? jobRes.data : [];

        // normalize incoming job objects to our Job type
        const normalized: Job[] = arr.map((j: any) => {
          const id = String(j._id ?? j.id ?? "");
          let companyName = "";
          if (j.company) {
            if (typeof j.company === "object") {
              companyName = j.company.fullname ?? j.company.name ?? "";
            } else {
              companyName = String(j.company);
            }
          }
          return {
            id,
            title: j.title ?? "Untitled",
            company: companyName,
            skills: Array.isArray(j.skills) ? j.skills : [],
            salary: j.salary ?? "",
            location: j.location ?? "",
            description: j.description ?? "",
            score: j.score ?? undefined,
          };
        });

        setJobs(normalized);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
    // only re-run on email change
  }, [userdata?.email]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const displayedJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase()) ||
      job.skills.some((skill) =>
        skill.toLowerCase().includes(search.toLowerCase())
      )
  );

  return (
    <div style={{ backgroundColor: "#FFFDF5", minHeight: "100vh" }}>
      <div className="container py-5">
        <div className="row align-items-center gx-5">
          <div className="col-lg-7">
            <h1 style={{ fontWeight: 700, fontSize: "2.8rem", marginBottom: 12 }}>
              Your <span style={{ color: "#FF5C35" }}>future</span> starts here
            </h1>
            <p className="text-muted mb-4" style={{ fontSize: 18 }}>
              Discover curated jobs that match your skills. Get hired by top companies.
            </p>
            <div className="d-flex gap-4 mt-4">
              <div>
                <div style={{ fontWeight: 700, color: "#333" }}>11M+</div>
                <div className="text-muted" style={{ fontSize: 13 }}>Job opportunities</div>
              </div>
              <div>
                <div style={{ fontWeight: 700, color: "#333" }}>Top Companies</div>
                <div className="text-muted" style={{ fontSize: 13 }}>Hire skilled talent</div>
              </div>
            </div>
          </div>

          <div className="col-lg-5 d-none d-lg-block">
            <div className="text-end">
              <img
                src='https://d8it4huxumps7.cloudfront.net/uploads/images/676e5f765e786_internship_portal.png?d=1000x600'
                alt="hero"
                style={{ maxWidth: "100%", height: "auto", borderRadius: 12 }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container pb-5">
        <div className="input-group mb-4 shadow-sm">
          <input
            type="text"
            className="form-control form-control-lg rounded-start-pill"
            placeholder="Search for skill / job title / company name"
            value={search}
            onChange={handleSearch}
            aria-label="Search jobs"
          />
          <button
            className="btn rounded-end-pill"
            style={{ backgroundColor: "#FF5C35", color: "#fff" }}
            onClick={() => {}}
          >
            Search
          </button>
        </div>

        <h4 className="mb-4">Jobs you might like</h4>

        <div className="row g-4">
          {displayedJobs.length === 0 ? (
            <div className="col-12">
              <div>No matching jobs found.</div>
            </div>
          ) : (
            displayedJobs.map((job) => (
              <div className="col-12 col-md-6 col-lg-4" key={job.id}>
                <div className="card h-100 shadow-sm">
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{job.title}</h5>
                    <h6 className="text-muted" style={{ fontSize: 14 }}>
                      {job.company || "Company"}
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

export default JobSeekerDashboard;
