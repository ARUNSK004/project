// ApplicationsList.tsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';

type AppType = {
  _id: string;
  job: any;
  status: string;
  appliedAt: string;
  jobSnapshot?: any;
};

const ApplicationsList: React.FC = () => {
      var userdata:any=localStorage.getItem("user")      

    userdata=JSON.parse(userdata)
  const [apps, setApps] = useState<AppType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  const userId = localStorage.getItem('jobseekerId') || '';
const token = localStorage.getItem("token");
  useEffect(() => {
    const fetchApps = async () => {
      setLoading(true);
      setError(null);
      try {

        const res = await axios.get(`http://localhost:5000/api/v1/my-application`,{
  headers: { Authorization: `Bearer ${token}` }
});
        const raw = res.data;

        const normalized: AppType[] = raw.map((a: any) => ({
          _id: a._id,
          job: a.job ?? a.jobSnapshot ?? {},
          status: a.status ?? "Applied",
          appliedAt: a.appliedAt ?? a.createdAt ?? new Date().toISOString(),
          jobSnapshot: a.jobSnapshot ?? undefined
        }));

        setApps(normalized);
      } catch (err: any) {
        console.error("Failed to fetch apps:", err);
        setError("Failed to load applications.");
      } finally {
        setLoading(false);
      }
    };

    fetchApps();
  }, [userId]);

  if (loading) return <div className="text-center py-4">Loading applications...</div>;
  if (error) return <div className="text-danger text-center py-4">{error}</div>;
  if (!apps.length) return <div className="text-center py-4">No applications yet.</div>;

  const safeFormat = (iso?: string) => {
    if (!iso) return "-";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "-";
    return format(d, "dd MMM yyyy");
  };

  return (
    <div className='container-fluid' style={{backgroundColor: "#FFFDF5",minHeight: "100vh"}}>
    <div className="container-fluid p-3 row g-4">
      {apps.map((a) => {
        const job = a.job || a.jobSnapshot || {};
        const companyName = (job.company && job.company.fullname) || job.company?.name || job.company;
        return (
          <div key={a._id} className="col-12 col-md-6">
            <div className="card shadow-sm">
              <div className="card-body d-flex justify-content-between align-items-start">
                <div>
                  <h5 className="mb-1">{job.title ?? "Untitled role"}</h5>
                  <div className="small text-muted">{companyName ?? "Unknown company"}</div>
                  <div className="mt-2 small text-muted">Applied: {safeFormat(a.appliedAt)}</div>
                </div>
                <div className="text-end">
                  <div className={`badge ${a.status === 'Applied' ? 'bg-secondary' : a.status === 'Interview Scheduled' ? 'bg-info' : a.status === 'Under Review' ? 'bg-warning text-dark' : a.status === 'Rejected' ? 'bg-danger' : a.status === 'Hired' ? 'bg-success' : 'bg-secondary'} text-white`}>
                    {a.status}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
    </div>
  );
};

export default ApplicationsList;
