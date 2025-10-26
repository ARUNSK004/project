import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link, useNavigate } from "react-router-dom";

const PROJECT_ORANGE = "#FF5C35";

type Job = {
  _id: string;
  id?: string;
  title: string;
  company: string;
  description: string;
  skills: string[];
  location: string;
  salary?: string;
  postedDate: string;
  endDate: string;
  score?: Record<string, number>;
};

type User = {
  name: string;
  skills: string[];
  score?: Record<string, number>;
  email?: string;
  resume?:File
};

const ApplyJob: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successmsg, setSuccessmsg] = useState<string | null>(null);
  const [missingSkills,setMissingSkills]=useState<string[]>([])

  const userSkills = user?.skills ?? [];
  const canApply = missingSkills.length === 0;

useEffect(() => {
  const fetchAll = async () => {
    setError(null);

    try {
      const jobRes = await axios.get<Job>(`http://localhost:5000/Home/${id}`)
      const jobData = jobRes.data;
      
      const userRes = await axios.get<User>("http://localhost:5000/user/me")
        .catch(() => ({
          data: {
            name: "John Doe",
            skills: ["React", "TypeScript", "Node.js", "SQL", "CSS"],
            score: {
              React: 85,
              TypeScript: 75,
              "Node.js": 80,
              SQL: 75,
              CSS: 65,
            },
            email: "john@example.com",
          },
        }));

      const userData = userRes.data;

      const data: string[] = [];
      jobData.skills.forEach((s) => {
        const required = jobData.score?.[s] ?? 0;
        const userVal = (userData.score as Record<string, number>)?.[s] ?? 0;
        if (userVal < required) {
          data.push(s);
        }
      });
      setJob(jobData);
      setUser(userData);
      setMissingSkills(data);

      console.log("Missing skills:", data);
    } catch (err) {
      console.error(err);
      setError("Failed to load job or user data.");
    }
  };

  fetchAll();
}, [id]);


  const handleApply = async () => {
    if(!job || !user)return 
    setSuccessmsg(null);
    try {
      const payload = {
        jobId:job.id,
        userEmail: user.email,
        userName: user.name,
        userResume:user.resume,
        appliedAt: new Date().toISOString(),
      };
      let finalcall=await axios.post("/api/apply", payload)
      if(finalcall.status==200){
      setSuccessmsg("Application submitted successfully!");
      navigate('/jobseeker-dashboard');
      }
      else{
        throw new Error('error while posting')
      }
    } catch (err) {
      console.error(err);
      setError("Failed to submit application. Please try again later.");
    }
  };
 

  if (!job) {
    return (
      <div className="container py-5" style={{ backgroundColor: "#FFFDF5", minHeight: "70vh" }}>
        <div className="alert alert-danger">{error ?? "Job not found."}</div>
        <Link to="/jobseeker-dashboard" className="btn btn-outline-secondary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "#FFFDF5", minHeight: "100vh", paddingBottom: 40 }}>
      <div className="container py-5">
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h2 style={{ fontWeight: 700 }}>
              {job.title} <small className="text-muted" style={{ fontSize: 16 }}>at {job.company}</small>
            </h2>
            <div className="text-muted mt-1">
              <strong>Posted:</strong>{" "}
              {job.postedDate && new Date(job.postedDate).toLocaleDateString()}{" "}
              {job.endDate && (
                <>
                  {"  "}<strong>Ends:</strong> {new Date(job.endDate).toLocaleDateString()}
                </>
              )}
            </div>
          </div>

          <div className="text-end">
            <div style={{ fontWeight: 700, color: "#0ca02c" }}>{job.salary}</div>
            <div className="text-muted" style={{ fontSize: 14 }}>{job.location}</div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            <div className="card shadow-sm mb-4">
              <div className="card-body">
                <h5 className="mb-3">Job Description</h5>
                <p className="text-muted">{job.description}</p>
              </div>
            </div>

            <div className="card shadow-sm mb-4">
              <div className="card-body">
                <h5 className="mb-3">Required Skills</h5>
                <div className="d-flex flex-wrap gap-2">
                      <strong>Skills:</strong> {job.skills.join(", ")}
                </div>

                {job.score && (
                  <>
                    <hr />
                    <h6 className="mb-2">Skill score requirements</h6>
                    <div>
                      {job.skills.map((s) => {
                        const required = job.score?.[s] ?? 0;
                        const userVal = user?.score?.[s] ?? 0;
                        return (
                          <div key={s} className="d-flex align-items-center mb-2">
                            <div style={{ width: 140 }}>{s}</div>
                            <div>Required Score: {required}</div>
                            <div className="ps-3">Your Score: {userVal}</div>
                            <div className="ps-3">Eligibility: {userVal >= required ?  <span className="text-success">Met</span> : <span className="text-danger">Not Met</span>}</div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5>Apply for this job</h5>
                <p className="text-muted small mb-3">
                  {canApply ? (
                    <>You match all required skills — you can apply.</>
                  ) : (
                    <>You are missing <strong>{missingSkills.join(", ")}</strong>. Please upskill to apply.</>
                  )}
                </p>

                <div className="mb-3" style={{ fontSize: 13 }}>
                      <strong>Your Skills:</strong> {userSkills.join(", ")}
                    </div>

                <div className="d-grid">
                  <button
                    className="btn"
                    style={{
                      backgroundColor:  PROJECT_ORANGE,
                      color:"white"
                    }}
                    disabled={!canApply}
                    onClick={handleApply}
                  >
                   Apply Now
                  </button>
                  {successmsg && (
                  <span className="text-sucess">{successmsg}</span>
                )}
                {error && <span className="text-danger">{error}</span>}
                </div>

                <div className="mt-3 text-center">
                  <Link to="/jobseeker-dashboard" className="text-decoration-none" style={{ color: PROJECT_ORANGE }}>
                    ← Back to dashboard
                  </Link>
                </div>
              </div>
            </div>
            <div className="card shadow-sm mt-3">
              <div className="card-body">
                <h6>Why matching skills matter</h6>
                <p className="text-muted small mb-0">
                  Employers look for candidates with required skill sets. If your profile lacks certain skills,
                  consider taking a short course to improve your chances.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplyJob;
