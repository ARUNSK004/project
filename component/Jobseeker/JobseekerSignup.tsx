// JobseekerSignup.tsx
import React, { useState, ChangeEvent, FormEvent, Dispatch, SetStateAction } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { validateemail, validatepassword, validatefullname, validatemobile, skillsetvalidate, preferencevalidate } from '../../asset/ValidateForm';
import axios from 'axios';

type User= { name: string; type: "jobseeker" | "employer"; email:string }
interface Navbarprops{ setUser:Dispatch<SetStateAction<User | null>> }

enum Skills { Java = 'Java', Python = 'Python', Ruby = 'Ruby', JavaScript = 'JavaScript', TypeScript = 'TypeScript', React = 'React', NodeJS = 'NodeJS', AWS = 'AWS', Docker = 'Docker', MongoDB = 'MongoDB' }
enum Preference { Fulltime = 'Fulltime', Remote = 'Remote', Parttime = 'Parttime', Contract = 'Contract', Internship = 'Internship' }

interface JobseekerFormData {
  email: string;
  password: string;
  confirmpassword?: string;
  fullname: string;
  skills: Skills[];
  preferredJob: Preference[];
  resume: File | null;
  phonenumber: string;
  experience: string;
  usertype:string;
  test:boolean;
}

interface FormErrors {
  email?: string;
  password?: string;
  confirmpassword?: string;
  fullname?: string;
  skills?: string;
  preferredJob?: string;
  resume?: string;
  phonenumber?: string;
  invalid?:string;
  experience?:string;
}

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

const JobseekerSignup: React.FC<Navbarprops> = ({setUser}:Navbarprops) => {
  const navigate = useNavigate();
  const [data, setData] = useState<JobseekerFormData>({
    email: '',
    password: '',
    confirmpassword: '',
    fullname: '',
    skills: [],
    preferredJob: [],
    resume: null,
    phonenumber: "",
    experience: '',
    usertype:'jobseeker',
    test:false
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target as HTMLInputElement;
    setData(prev => ({ ...prev, [name]: value }));
    switch (name) {
      case 'email':
        validateemail(value) ? setErrors(prev => ({ ...prev, email: '' })) : setErrors(prev => ({ ...prev, email: 'Invalid Email' }));
        break;
      case 'password':
        validatepassword(value) ? setErrors(prev => ({ ...prev, password: '' })) : setErrors(prev => ({ ...prev, password: 'Password must be at least 8 characters' }));
        break;
      case 'fullname':
        validatefullname(value) ? setErrors(prev => ({ ...prev, fullname: '' })) : setErrors(prev => ({ ...prev, fullname: 'Invalid full name' }));
        break;
      case 'phonenumber':
        validatemobile(value) ? setErrors(prev => ({ ...prev, phonenumber: '' })) : setErrors(prev => ({ ...prev, phonenumber: 'Invalid phone number' }));
        break;
      case 'confirmpassword':
        value === data.password ? setErrors(prev => ({ ...prev, confirmpassword: '' })) : setErrors(prev => ({ ...prev, confirmpassword: 'Passwords do not match' }));
        break;
      case 'experience':
        setErrors(prev => ({ ...prev, experience: value ? '' : 'Please select experience' }));
        break;
      default:
        break;
    }
  };

  const handleSkillChange = (skill: Skills) => {
    const updatedSkills = data.skills.includes(skill) ? data.skills.filter(s => s !== skill) : [...data.skills, skill];
    setData(prev => ({ ...prev, skills: updatedSkills }));
    skillsetvalidate(updatedSkills) ? setErrors(prev => ({ ...prev, skills: '' })) : setErrors(prev => ({ ...prev, skills: 'Please select at least one skill' }));
  };

  const handlePreferenceChange = (preference: Preference) => {
    const updatedPreferences = data.preferredJob.includes(preference) ? data.preferredJob.filter(p => p !== preference) : [...data.preferredJob, preference];
    setData(prev => ({ ...prev, preferredJob: updatedPreferences }));
    preferencevalidate(updatedPreferences) ? setErrors(prev => ({ ...prev, preferredJob: '' })) : setErrors(prev => ({ ...prev, preferredJob: 'Please select at least one job preference' }));
  };

  const handleResumeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    const validTypes = ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      setErrors(prev => ({ ...prev, resume: 'Please upload a PDF or Word document' }));
      setData(prev => ({ ...prev, resume: null }));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrors(prev => ({ ...prev, resume: 'File must be 2 MB or smaller' }));
      setData(prev => ({ ...prev, resume: null }));
      return;
    }
    setErrors(prev => ({ ...prev, resume: '' }));
    setData(prev => ({ ...prev, resume: file }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // quick client validation
    if (errors.email || errors.password || errors.fullname || errors.phonenumber || errors.experience || errors.confirmpassword || errors.skills || errors.preferredJob || errors.resume) {
      setErrors(prev => ({ ...prev, invalid: 'Please fix errors before submitting' }));
      return;
    }

    // additional required checks
    if (!data.email || !data.password || !data.fullname || !data.phonenumber || !data.experience) {
      setErrors(prev => ({ ...prev, invalid: 'Please fill all required fields' }));
      return;
    }
    if (data.skills.length === 0) {
      setErrors(prev => ({ ...prev, skills: 'Please select at least one skill' }));
      return;
    }
    if (!data.resume) {
      setErrors(prev => ({ ...prev, resume: 'Please upload resume (max 2MB)' }));
      return;
    }

    try {
      // Build FormData
      const form = new FormData();
      form.append('fullname', data.fullname);
      form.append('email', data.email);
      form.append('password', data.password);
      form.append('phonenumber', data.phonenumber);
      form.append('experience', data.experience);
      form.append('usertype', data.usertype);
      form.append('test', String(data.test));
      form.append('skills', JSON.stringify(data.skills));
      form.append('preferredJob', JSON.stringify(data.preferredJob));
      form.append('resume', data.resume as Blob, data.resume!.name);

      // POST multipart/form-data
      const res = await axios.post('http://localhost:5000/api/v1/signup', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // success
      localStorage.setItem("user", JSON.stringify({ name: data.fullname, email: data.email, type: "jobseeker" }));
      setUser({ name: data.fullname, email: data.email, type: "jobseeker" });
      navigate('/login');
    } catch (err: any) {
      console.error('Signup error:', err);
      setErrors(prev => ({ ...prev, invalid: err?.response?.data || 'Signup failed. Try again.' }));
    }
  };

  return (
    <div className="container-fluid vh-100 p-0">
      <div className="row h-100 m-0">
        <div className="col-md-6 d-none d-md-flex flex-column justify-content-center align-items-center p-5" style={{ backgroundColor: '#FFC107' }}>
          <div className="mb-4 text-center">
            <img src="https://d8it4huxumps7.cloudfront.net/uploads/images/login/login-img-2.png?d=734x734" alt="Job Seeker" className="img-fluid fixed" style={{ maxWidth: '500px' }} />
          </div>
        </div>

        <div className="col-md-6 d-flex flex-column justify-content-center align-items-center p-5 bg-light">
          <div className="w-100" style={{ maxWidth: '500px' }}>
            <h2 className="mb-4 text-center">Candidate Sign Up</h2>

            <form onSubmit={handleSubmit}>
              {/* Fullname */}
              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input name="fullname" value={data.fullname} onChange={handleInputChange} className='form-control' />
                {errors.fullname && <span className="text-danger">{errors.fullname}</span>}
              </div>

              {/* Email */}
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input name="email" value={data.email} onChange={handleInputChange} className='form-control' />
                {errors.email && <span className="text-danger">{errors.email}</span>}
              </div>

              {/* Phone */}
              <div className="mb-3">
                <label className="form-label">Phone Number</label>
                <input name="phonenumber" value={data.phonenumber} onChange={handleInputChange} className='form-control' />
                {errors.phonenumber && <span className="text-danger">{errors.phonenumber}</span>}
              </div>

              {/* Password & confirm */}
              <div className="mb-3">
                <label className="form-label">Password</label>
                <input name="password" type="password" value={data.password} onChange={handleInputChange} className='form-control' />
                {errors.password && <span className="text-danger">{errors.password}</span>}
              </div>

              <div className="mb-3">
                <label className="form-label">Confirm Password</label>
                <input name="confirmpassword" type="password" value={data.confirmpassword} onChange={handleInputChange} className='form-control' />
                {errors.confirmpassword && <span className="text-danger">{errors.confirmpassword}</span>}
              </div>

              {/* Skills */}
              <div className="mb-3">
                <label className="form-label">Skills</label>
                <div className={`border rounded p-3 bg-white ${errors.skills ? 'is-invalid' : ''}`}>
                  <div className="row g-2">
                    {Object.values(Skills).map(skill => (
                      <div key={skill} className="col-md-6">
                        <div className="form-check">
                          <input className="form-check-input" type="checkbox" id={`skill-${skill}`} checked={data.skills.includes(skill)} onChange={() => handleSkillChange(skill)} />
                          <label className="form-check-label" htmlFor={`skill-${skill}`}>{skill}</label>
                        </div>
                      </div>
                    ))}
                  </div>
                  {errors.skills && <span className="text-danger">{errors.skills}</span>}
                </div>
              </div>

              {/* Preferences */}
              <div className="mb-3">
                <label className="form-label">Job Preferences</label>
                <div className={`border rounded p-3 bg-white ${errors.preferredJob ? 'is-invalid' : ''}`}>
                  <div className="row g-2">
                    {Object.values(Preference).map(pref => (
                      <div key={pref} className="col-md-6">
                        <div className="form-check">
                          <input className="form-check-input" type="checkbox" id={`pref-${pref}`} checked={data.preferredJob.includes(pref)} onChange={() => handlePreferenceChange(pref)} />
                          <label className="form-check-label" htmlFor={`pref-${pref}`}>{pref}</label>
                        </div>
                      </div>
                    ))}
                  </div>
                  {errors.preferredJob && <span className="text-danger">{errors.preferredJob}</span>}
                </div>
              </div>

              {/* Experience */}
              <div className="mb-3">
                <label className="form-label">Experience</label>
                <select name="experience" value={data.experience} onChange={handleInputChange} className="form-select">
                  <option value="">Select experience</option>
                  <option value="Fresher">Fresher</option>
                  <option value="1-3">1-3</option>
                  <option value="4-7">4-7</option>
                  <option value="7+">7+</option>
                </select>
                {errors.experience && <span className="text-danger">{errors.experience}</span>}
              </div>

              {/* Resume */}
              <div className="mb-3">
                <label className="form-label">Resume (PDF / DOC / DOCX — max 2 MB)</label>
                <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeChange} className="form-control" />
                {data.resume && <div className="mt-2"><small className="text-muted">Selected: {data.resume.name}</small></div>}
                {errors.resume && <span className="text-danger">{errors.resume}</span>}
              </div>

              <button type="submit" className="btn btn-primary w-100 mb-3">Sign Up</button>
              {errors.invalid && <span className="text-danger">{errors.invalid}</span>}
            </form>

            <div className="text-center">
              <p>Already have an account? <Link to="/login" className="text-decoration-none">Login</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobseekerSignup;
