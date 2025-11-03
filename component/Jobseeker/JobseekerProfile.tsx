// JobseekerProfile.tsx
import React, { ChangeEvent, FormEvent, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export enum Skills {
  Java = "Java",
  Python = "Python",
  Ruby = "Ruby",
  JavaScript = "JavaScript",
  TypeScript = "TypeScript",
  React = "React",
  NodeJS = "NodeJS",
  AWS = "AWS",
  Docker = "Docker",
  MongoDB = "MongoDB",
}

export enum Preference {
  Fulltime = "Fulltime",
  Remote = "Remote",
  Parttime = "Parttime",
  Contract = "Contract",
  Internship = "Internship",
}

interface JobseekerProfile {
  id?: string;
  fullname: string;
  email: string;
  phonenumber: string;
  experience: string;
  skills: string[];
  preferredJob: string[];
  resume?: any;
  linkedin?: string | null;
  github?: string | null;
  leetcode?: string | null;
  score?: Record<string, number>; // <-- score from backend
}

export interface SkillsProps {
  newSkills: Skills[];
  setNewSkills: React.Dispatch<React.SetStateAction<Skills[]>>;
}

const BG = "#FFFDF5";
const ACCENT = "#FF5C35";

const JobseekerProfile: React.FC<SkillsProps> = ({ newSkills, setNewSkills }) => {
  const navigate = useNavigate();
  const [profile, setProfile] = React.useState<JobseekerProfile | null>(null);
  const [updatedResume, setUpdatedResume] = React.useState<File | null>(null);
  const [message, setMessage] = React.useState<string>("");

  const stored = localStorage.getItem("user");
  const userdata = stored ? JSON.parse(stored) : null;
  const token = localStorage.getItem("token") ?? "";

  React.useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/v1/jobseeker-profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = res.data ?? {};
        setProfile({
          fullname: data.fullname ?? "",
          email: data.email ?? "",
          phonenumber: data.phonenumber ?? "",
          experience: data.experience ?? "",
          skills: Array.isArray(data.skills) ? data.skills : [],
          preferredJob: Array.isArray(data.preferenceJob) ? data.preferenceJob : [],
          linkedin: data.linkedin ?? null,
          github: data.github ?? null,
          leetcode: data.leetcode ?? null,
          resume: data.resume ?? null,
          score: data.score ?? {},
        });
      } catch (err) {
        console.error("Failed to load profile", err);
      }
    };
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userdata?.email]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!profile) return;
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
  };

  const handleSkillChange = (skill: Skills) => {
    if (!profile) return;
    const skillStr = String(skill);
    let updatedSkills: string[];
    if (profile.skills.includes(skillStr)) {
      updatedSkills = profile.skills.filter((s) => s !== skillStr);
      setNewSkills((prev) => prev.filter((s) => s !== skill));
    } else {
      updatedSkills = [...profile.skills, skillStr];
      setNewSkills((prev) => [...prev, skill]);
    }
    setProfile({ ...profile, skills: updatedSkills });
  };

  const handleResumeUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setUpdatedResume(file);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setMessage("");

    try {
      profile.resume=updatedResume
      console.log(updatedResume)
      const res = await axios.put(`http://localhost:5000/api/v1/jobseeker-profile`, {...profile,resume:updatedResume}, {
        headers: {
          Authorization: `Bearer ${token}`,'Content-Type': 'multipart/form-data'
        },
      });
      console.log(res)

      setMessage("Profile updated successfully!");

      // If newly selected skills exist, navigate to quiz and pass newSkills
      if (newSkills.length>0) {
        // pass via state; quiz route can read via useLocation()
        navigate("/quiz");
        setMessage("")
        setNewSkills([])
        setProfile(null)
        setUpdatedResume(null)
        return;
      }

      navigate("/jobseeker-dashboard");
      setMessage("")
        setNewSkills([])
        setProfile(null)
        setUpdatedResume(null)
    } catch (err) {
      console.error("Failed to update profile", err);
      setMessage("Failed to update. Try again.");
    }
  };


  if (!profile) return <div className="text-center mt-5">Loading profile...</div>;
 function resumeUrl(resume?: string) {
    if (!resume) return null;
    return `http://localhost:5000/uploads/${encodeURIComponent(resume)}`;
  }

  console.log(profile.resume)
  return (
    <div style={{ backgroundColor: BG }}>
      <div className="container py-5" style={{ maxWidth: 800 }}>
        <h2 className="mb-4 text-center" style={{ color: ACCENT }}>
          My Profile
        </h2>

        <form onSubmit={handleSave} className="bg-white p-4 rounded shadow-sm">
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input className="form-control" name="fullname" value={profile.fullname} onChange={handleChange} />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input className="form-control" name="email" type="email" value={profile.email} readOnly disabled />
          </div>

          <div className="mb-3">
            <label className="form-label">Phone Number</label>
            <input className="form-control" name="phonenumber" value={profile.phonenumber} onChange={handleChange} />
          </div>

          <div className="mb-3">
            <label className="form-label">Experience</label>
            <select className="form-select" name="experience" value={profile.experience} onChange={handleChange}>
              <option value="">Select experience</option>
              <option value="Fresher">Fresher</option>
              <option value="1-3">1-3</option>
              <option value="4-7">4-7</option>
              <option value="7+">7+</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Skills</label>
            <div className="row g-2">
              {Object.values(Skills).map((skill) => {
                const checked = profile.skills.includes(skill);
                return (
                  <div key={skill} className="col-md-6">
                    <div className="form-check d-flex align-items-center">
                      <input type="checkbox" className="form-check-input me-2" checked={checked} onChange={() => handleSkillChange(skill)} />
                      <label className="form-check-label">{skill}</label>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Display skill scores (readable) */}
          {profile.score && Object.keys(profile.score).length > 0 && (
            <div className="mb-3">
              <label className="form-label">Skill Scores</label>
              <div className="p-3 border rounded">
                <div className="row">
                  {Object.entries(profile.score).map(([skill, val]) => (
                    <div key={skill} className="col-6 mb-2">
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <strong>{skill}</strong>
                        <span>{Number(val)}%</span>
                      </div>
                      <div className="progress mt-1" style={{ height: 8 }}>
                        <div className="progress-bar" role="progressbar" style={{ width: `${Number(val)}%` }} aria-valuenow={Number(val)} aria-valuemin={0} aria-valuemax={100} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="mb-3">
            <label className="form-label">Job Preferences</label>
            <div className="row g-2">
              {Object.values(Preference).map((pref) => (
                <div key={pref} className="col-md-6">
                  <div className="form-check">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={profile.preferredJob.includes(pref)}
                      onChange={() =>
                        setProfile({
                          ...profile,
                          preferredJob: profile.preferredJob.includes(pref) ? profile.preferredJob.filter((p) => p !== pref) : [...profile.preferredJob, pref],
                        })
                      }
                    />
                    <label className="form-check-label">{pref}</label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Social Profiles</label>
            <input type="url" className="form-control mb-2" name="linkedin" value={profile.linkedin ?? ""} placeholder="LinkedIn URL" onChange={handleChange} />
            <input type="url" className="form-control mb-2" name="github" value={profile.github ?? ""} placeholder="GitHub URL" onChange={handleChange} />
            <input type="url" className="form-control" name="leetcode" value={profile.leetcode ?? ""} placeholder="LeetCode URL" onChange={handleChange} />
          </div>

          <div className="mb-3">
            <label className="form-label">Resume</label>
            <input type="file" className="form-control" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} />
          </div>
          <div className="mt-2 mb-2">
                            {profile.resume ? (
                              <a href={resumeUrl(profile.resume[0]) ?? "#"} target="_blank" rel="noreferrer">View Resume</a>
                            ) : (
                              <span className="text-muted">No resume</span>
                            )}
                          </div>
          <button type="submit" className="btn btn-primary w-100" style={{ backgroundColor: ACCENT, borderColor: ACCENT }}>
            Save Changes
          </button>

          {message && <div className="text-center mt-3 text-success">{message}</div>}
        </form>
      </div>
    </div>
  );
};

export default JobseekerProfile;
