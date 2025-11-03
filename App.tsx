import './App.css';
import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './component/Navbar';
import Home from './component/Home';
import Login from './component/Login';
import SelectSignup from './component/SelectSignup';
import JobseekerSignup from './component/Jobseeker/JobseekerSignup';
import EmployeeSignup from './component/Employer/EmployeeSignup';
import Quiz from './component/Jobseeker/Quiz';
import JobSeekerDashboard from './component/Jobseeker/JobSeekerDashboard';
import ApplyJob from './component/Jobseeker/ApplyJob';
import Jobs from './component/Jobseeker/Jobs';
import Companys from './component/Jobseeker/Companys';
import Visitcompany from './component/Jobseeker/Visitcompany';
import JobseekerProfile from './component/Jobseeker/JobseekerProfile';
import ApplicationList from './component/Jobseeker/ApplicationList';
import Message from './component/Message';
import EmployerDashboard from './component/Employer/EmployeeDashboard';
import JobPost from './component/Employer/JobPost'
import EmployeeProfile from './component/Employer/EmployeeProfile';
import TotalPostedJobs from './component/Employer/TotalJobpost';
import JobApplicantsView from './component/Employer/JobApplicantsView';
import InterviewScheduler from './component/Employer/InterviewScheduler';

interface User {

  name: string;

  type: "jobseeker" | "employer";

  email:string

}
enum Skills {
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



function App() {
   const [user, setUser] = useState<User|null>(null);
   const [newSkills, setNewSkills] = useState<Skills[]>([]);
  return (
    <BrowserRouter>
    <Navbar user={user} setUser={setUser} />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path='/login' element={<Login setUser={setUser} />} />
      <Route path='/select-signup' element={<SelectSignup/>}/>
      <Route path='/signup-jobseeker' element={<JobseekerSignup setUser={setUser} />} />
      <Route path='/signup-employee' element={<EmployeeSignup/>}/>
      <Route path='/quiz' element={<Quiz  newSkills={newSkills}/>}/>
      <Route path='/jobseeker-dashboard' element={<JobSeekerDashboard/>}/>
      <Route path='/job/:id' element={<ApplyJob/>}/>
      <Route path='/jobs' element={<Jobs />} />
      <Route path='/companies' element={<Companys />} />
      <Route path='/company/:id' element={<Visitcompany/>}/>
      <Route path='/jobseeker-profile' element={<JobseekerProfile setNewSkills={setNewSkills} newSkills={newSkills}/>}/>
      <Route path='/my-applications' element={<ApplicationList/>}/>
      <Route path='/messages' element={<Message/>}/>
      <Route path='/employee-dashboard' element={<EmployerDashboard/>}/> 
      <Route path='/post-job' element={<JobPost />}/>
      <Route path='/employee-profile' element={<EmployeeProfile/>}/>
      <Route path='/totaljobpost' element={<TotalPostedJobs/>}/>
      <Route path='/postuser/:id' element={<JobApplicantsView/>}/>
      <Route path='/interview-schedule' element={<InterviewScheduler/>}/>
    </Routes>

    </BrowserRouter>

  );
}

export default App;