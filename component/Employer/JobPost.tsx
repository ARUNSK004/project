import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

/** --- Enums (cleaned / valid TS syntax) --- **/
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

/** --- Types --- **/
type ScoreItem = { skill: string; score: number };

type JobFormData = {
  title: string;
  salary: string;
  skills: string[];
  description: string;
  preference: Preference | "";
  experience: string;
  location: string;
  score: ScoreItem[];
  endDate: string; // <-- ✅ added here
};

/** --- Experience options (feel free to change) --- **/
const EXPERIENCE_OPTIONS = [
  "Fresher",
  "0-1 years",
  "1-3 years",
  "3-5 years",
  "5+ years",
];

export default function JobPostForm() {
const [formData, setFormData] = useState<JobFormData>({
  title: "",
  salary: "",
  skills: [],
  description: "",
  preference: "",
  experience: "",
  location: "",
  score: [],
  endDate: "", // ✅ added
});
  const navigate=useNavigate()
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // read logged-in user from localStorage (if any)
  let userdata: any = localStorage.getItem("user");
  userdata = userdata ? JSON.parse(userdata) : null;

  // sync score array when skills change:
  useEffect(() => {
    setFormData(prev => {
      const existingScoreMap = new Map(prev.score.map(s => [s.skill, s.score]));
      const newScore: ScoreItem[] = prev.skills.map(skill => ({
        skill,
        score: existingScoreMap.has(skill) ? (existingScoreMap.get(skill) as number) : 0,
      }));
      return { ...prev, score: newScore };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.skills.length]);

  // helper to toggle skill checkbox
  const toggleSkill = (skill: Skills) => {
    setFormData(prev => {
      const exists = prev.skills.includes(skill);
      const nextSkills = exists ? prev.skills.filter(s => s !== skill) : [...prev.skills, skill];
      const existingMap = new Map(prev.score.map(s => [s.skill, s.score]));
      const nextScore = nextSkills.map(s => ({ skill: s, score: existingMap.get(s) ?? 0 }));
      return { ...prev, skills: nextSkills, score: nextScore };
    });
  };

  // update numeric score for a skill
  const updateScoreForSkill = (skill: string, value: number) => {
    setFormData(prev => {
      const nextScore = prev.score.map(s => (s.skill === skill ? { ...s, score: value } : s));
      return { ...prev, score: nextScore };
    });
  };

  // general form field change
  const setField = <K extends keyof JobFormData>(key: K, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    if (key=="endDate"){
      if (new Date().setHours(0,0,0,0) > new Date(value).setHours(0,0,0,0)){
        setError("End date should greater or equal to today")
      }
      else{
        setError("")
      }
    }
  };

  // submit handler
  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError(null);
  setMessage(null);

  // basic validation
  if (!formData.title.trim()) return setError("Title is required");
  if (!formData.description.trim()) return setError("Description is required");
  if (!formData.skills.length) return setError("Select at least one skill");
  if (!formData.preference) return setError("Select a preference");
  if (!formData.experience) return setError("Select experience");

  setLoading(true);
  try {
    // Convert formData.score (Array<{skill, score}>) into a single object { React: 70, Java: 50 }
    const lowercaseSkillKeys = false; // set to true if backend expects lowercase keys like 'react'
    const scoreMap: Record<string, number> = formData.score.reduce((acc, cur) => {
      const key = lowercaseSkillKeys ? cur.skill.toLowerCase() : cur.skill;
      acc[key] = Number(cur.score || 0);
      return acc;
    }, {} as Record<string, number>);

    // Build final payload expected by backend (score is a single object/map)
const payload: any = {
  title: formData.title,
  salary: formData.salary,
  skills: formData.skills,
  description: formData.description,
  preference: formData.preference,
  experience: formData.experience,
  location: formData.location,
  score: scoreMap,
  endDate: formData.endDate, // ✅ added
};
const token = localStorage.getItem("token");
    // include company info from logged-in user if needed
    // payload.company = userdata?._id || userdata?.email;

    await axios.post(`http://localhost:5000/api/v1/post-job`, payload,{
  headers: { Authorization: `Bearer ${token}` }
});

    setMessage("Job posted successfully");
    setFormData({
      title: "",
      salary: "",
      skills: [],
      description: "",
      preference: "",
      experience: "",
      location: "",
      score: [],
      endDate:""
    });
    navigate('/employee-dashboard')
  } catch (err: any) {
    setError(err?.response?.data?.message || err?.message || "Failed to post job");
  } finally {
    setLoading(false);
  }
};

  return (
    <div style={{ backgroundColor: "#FFFDF5", minHeight: "100vh" }}>
      <div className="container my-4" style={{ width: "600px" }}>
        <h3>Create Job Post</h3>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Job Title</label>
            <input className="form-control" value={formData.title} onChange={e => setField("title", e.target.value)} />
          </div>

          <div className="mb-3 row">
            <div className="col">
              <label className="form-label">Salary</label>
              <input className="form-control" value={formData.salary} onChange={e => setField("salary", e.target.value)} />
            </div>
            <div className="col">
              <label className="form-label">Location</label>
              <input className="form-control" value={formData.location} onChange={e => setField("location", e.target.value)} />
            </div>
          </div>
            <div className="mb-3">
  <label className="form-label">Application End Date</label>
  <input
    type="date"
    className="form-control"
    value={formData.endDate}
    onChange={e => setField("endDate", e.target.value)}
  />
  {error && error}
</div>
          <div className="mb-3">
            <label className="form-label">Preference</label>
            <select className="form-select" value={formData.preference} onChange={e => setField("preference", e.target.value as Preference)}>
              <option value="">Select preference</option>
              {Object.values(Preference).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Experience</label>
            <select className="form-select" value={formData.experience} onChange={e => setField("experience", e.target.value)}>
              <option value="">Select experience</option>
              {EXPERIENCE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea className="form-control" rows={4} value={formData.description} onChange={e => setField("description", e.target.value)} />
          </div>

          <div className="mb-3">
            <label className="form-label">Skills (check to include)</label>
            <div className="d-flex flex-wrap">
              {Object.values(Skills).map(skill => {
                const checked = formData.skills.includes(skill);
                return (
                  <label key={skill} className="form-check me-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSkill(skill as Skills)}
                    />
                    <span className="form-check-label ms-1">{skill}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {formData.skills.length > 0 && (
            <div className="mb-3">
              <label className="form-label">Scores (set numeric weight for each selected skill)</label>
              {formData.score.map(item => (
                <div key={item.skill} className="d-flex align-items-center mb-2">
                  <div style={{ minWidth: 140 }}>{item.skill}</div>
                  <input
                    type="number"
                    className="form-control"
                    style={{ maxWidth: 120 }}
                    value={String(item.score)}
                    onChange={e => updateScoreForSkill(item.skill, Number(e.target.value || 0))}
                  />
                </div>
              ))}
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={error!==""}>
            {loading ? "Posting..." : "Post Job"}
          </button>
        </form>
      </div>
    </div>
  );
}
