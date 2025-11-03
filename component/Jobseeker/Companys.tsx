import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const PROJECT_ORANGE = "#FF5C35";

type Company = {
  _id: string;
  fullname: string;
  companyicon?: string;
  description?: string;
  industry?: string;
};

const Companys: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompany,setFilteredCompany]=useState<Company[]>([])
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCompanies = async () => {
      setError(null);
      try {
        const res = await axios.get<Company[]>("http://localhost:5000/api/v1/getcompanies");
        setCompanies(res.data);
      } catch (err) {
        console.error("Failed to fetch companies:", err);
        setError("Failed to load companies. Try again later.");
      }
    };
    fetchCompanies();
  }, []);

    useEffect(() => {
      let result = companies.filter(
        (c) =>
          c.fullname.toLowerCase().includes(search.toLowerCase())
      );
  
      setFilteredCompany(result);
    }, [companies,search]);

  function FileCard(filename :string) {
  return `http://localhost:5000/uploads/${encodeURIComponent(filename)}`;}

  return (
    <div style={{ backgroundColor: "#FFFDF5", minHeight: "100vh", paddingBottom: 40 }}>
      <div className="container py-5">
        <div className="text-center mb-4">
          <h2 className="fw-bold" style={{ color: PROJECT_ORANGE }}>
            Companies
          </h2>
          <p className="text-muted">Discover companies hiring now</p>
        </div>

        {/* Filters */}
        <div className="d-flex flex-wrap gap-3 justify-content-center mb-4">
          <input
            type="search"
            className="form-control shadow-sm rounded-start-pill rounded-end-pill"
            style={{ maxWidth: 420 }}
            placeholder="Search company fullname"
            value={search}
            onChange={(e) => setSearch(e.target.value)}/>
        </div>

          <div className="row g-4">
            {filteredCompany.length === 0 ? (
              <div className="col-12 text-center text-muted">No companies found.</div>
            ) : (
              
              filteredCompany.map((c) => (
                <div className="col-12 col-md-6 col-lg-4" key={c._id}>
                  <div className="card h-100 shadow-sm">
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex align-items-center gap-3 mb-3">
                        <div style={{ width: 64, height: 64, flexShrink: 0 }}>
                          {c.companyicon ? (
                          
                            <img
                              src={FileCard(c.companyicon)}
                              alt={c.fullname}
                              style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8 }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 64,
                                height: 64,
                                borderRadius: 8,
                                backgroundColor: "#FFF2F0",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#FF5C35",
                                fontWeight: 700,
                              }}
                            >
                              {c.fullname?.charAt(0)?.toUpperCase() ?? "C"}
                            </div>
                          )}
                        </div>

                        <div className="flex-grow-1">
                          <h5 className="mb-0" style={{ fontSize: 16 }}>{c.fullname}</h5>
                          <div className="text-muted small">{c.industry}</div>
                        </div>
                      </div>

                      <p className="text-muted small flex-grow-1">{c.description}</p>


                        <div className="ms-auto d-flex align-items-center gap-2">
                          <Link to={`/company/${c._id}`} className="btn btn-sm" style={{ backgroundColor: PROJECT_ORANGE, color: "#fff" }}>
                            View
                          </Link>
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

export default Companys;
