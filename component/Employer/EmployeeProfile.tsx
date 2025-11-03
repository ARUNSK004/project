import React, { useEffect, useState, ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

/**
 * Matches employeeschema:
 * fullname, email, password (not edited here), phonenumber, description,
 * companyicon (string / url), usertype, industry, linkedin, website
 */

type EmployeeProfileType = {
  fullname: string;
  email: string;
  phonenumber: string;
  description: string;
  companyicon?: string | null; // stored URL / filename on backend
  industry: string;
  linkedin?: string | null;
  website?: string | null;
};

export default function EmployeeProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<EmployeeProfileType | null>(null);
  const [companyIconFile, setCompanyIconFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // read logged-in user from localStorage
  let userdata: any = localStorage.getItem("user");
  userdata = userdata ? JSON.parse(userdata) : null;
  const email = userdata?.email;
const token = localStorage.getItem("token");
  useEffect(() => {
    if (!email) return;
    const fetchProfile = async () => {
      try {
        const res = await axios.get<EmployeeProfileType>(`http://localhost:5000/api/v1/employee-profile`,{
  headers: { Authorization: `Bearer ${token}` }
});
        const data = res.data;
        setProfile({
          fullname: data.fullname || "",
          email: data.email || email,
          phonenumber: data.phonenumber || "",
          description: data.description || "",
          companyicon: data.companyicon ?? null,
          industry: data.industry || "",
          linkedin: data.linkedin ?? null,
          website: data.website ?? null,
        });
      } catch (err) {
        console.error("Failed to load profile", err);
        setError("Unable to load profile.");
      }
    };
    fetchProfile();
  }, [email]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (!profile) return;
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setCompanyIconFile(f);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!profile) return;

    // basic validation
    if (!profile.fullname.trim()) return setError("Fullname is required");
    if (!profile.phonenumber.trim()) return setError("Phone number is required");
    if (!profile.industry.trim()) return setError("Industry is required");

    setLoading(true);
    try {
      // If a new file is selected -> send multipart/form-data
      if (companyIconFile) {
        const fd = new FormData();
        fd.append("fullname", profile.fullname);
        fd.append("phonenumber", profile.phonenumber);
        fd.append("description", profile.description || "");
        fd.append("industry", profile.industry);
        if (profile.linkedin) fd.append("linkedin", profile.linkedin);
        if (profile.website) fd.append("website", profile.website);
        fd.append("companyicon", companyIconFile); // backend should handle "companyicon" file
        // if backend expects email param in URL like your job endpoint
        await axios.put(`http://localhost:5000/api/v1/employee-profile`, fd,{
  headers: { Authorization: `Bearer ${token}` ,'Content-Type': 'multipart/form-data'}
});
      } else {
        // no file -> send JSON
        const payload = {
          fullname: profile.fullname,
          phonenumber: profile.phonenumber,
          description: profile.description,
          industry: profile.industry,
          linkedin: profile.linkedin,
          website: profile.website
        };
        await axios.put(`http://localhost:5000/api/v1/employee-profile`, payload,{
  headers: { Authorization: `Bearer ${token}`}
});
      }

      setMessage("Profile updated successfully");
      navigate("/employee-dashboard");
    } catch (err: any) {
      console.error("Failed to update profile", err);
      setError(err?.response?.data?.message || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return <div className="text-center mt-5">Loading profile...</div>;
  function FileCard(filename :string) {
  return `http://localhost:5000/uploads/${encodeURIComponent(filename)}`;}
  return (
    <div style={{ backgroundColor: "#FFFDF5", minHeight: "100vh" }}>
      <div className="container py-5" style={{ maxWidth: 800 }}>
        <h2 className="mb-4 text-center" style={{ color: "#FF5C35" }}>
          Employer Profile
        </h2>

        <form onSubmit={handleSave} className="bg-white p-4 rounded shadow-sm">
          <div className="mb-3">
            <label className="form-label">Company / Full Name</label>
            <input name="fullname" className="form-control" value={profile.fullname} onChange={handleChange} />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input name="email" className="form-control" value={profile.email} readOnly disabled />
          </div>

          <div className="mb-3">
            <label className="form-label">Phone Number</label>
            <input name="phonenumber" className="form-control" value={profile.phonenumber} onChange={handleChange} />
          </div>

          <div className="mb-3">
                <label htmlFor="industry" className="form-label">Company Type / Industry</label>
                <select
                  id="industry"
                  name="industry"
                  className="form-select border-secondary"
                  value={profile.industry}
                  onChange={handleChange}
                >
                  <option value="">Select industry</option>
                  <option value="MNC">MNC</option>
                  <option value="IT - Software">IT - Software</option>
                  <option value="Fintech">Fintech</option>
                  <option value="Startup">Startup</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>
              </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea name="description" className="form-control" rows={4} value={profile.description} onChange={handleChange} />
          </div>

          <div className="mb-3">
            <label className="form-label">Website</label>
            <input name="website" className="form-control" value={profile.website || ""} onChange={handleChange} />
          </div>

          <div className="mb-3">
            <label className="form-label">LinkedIn</label>
            <input name="linkedin" className="form-control" value={profile.linkedin || ""} onChange={handleChange} />
          </div>

          <div className="mb-3">
            <label className="form-label">Company Icon / Logo</label>
            <input type="file" accept="image/*" className="form-control" onChange={handleFileChange} />
            {profile.companyicon && !companyIconFile && (
              <div className="mt-2">
                <small>Current icon:</small>
                <div>
                  <img src={FileCard(profile.companyicon)} alt="company icon" style={{ maxWidth: 120, marginTop: 6 }} />
                </div>
              </div>
            )}
            {companyIconFile && (
              <div className="mt-2">
                <small>Picked file:</small>
                <div>{companyIconFile.name}</div>
              </div>
            )}
          </div>

          <button className="btn btn-primary w-100" type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>

          {message && <div className="text-center mt-3 text-success">{message}</div>}
          {error && <div className="text-center mt-3 text-danger">{error}</div>}
        </form>
      </div>
    </div>
  );
}
