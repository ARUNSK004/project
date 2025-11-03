const { default: mongoose, model } = require("mongoose")
const bcrypt = require("bcryptjs");
const dbModel=require("./dbModel")
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET


 

const modelservice={}


 

modelservice.pushjobseeker=async(data)=>{
    let model=await dbModel.jobseeker()
    console.log('data',data)
    const hashedPassword = await bcrypt.hash(data.password, 10);

    let formdata={

"fullname":data.fullname,

    "email":data.email,

    "password":hashedPassword,

    "skills":JSON.parse(data.skills),

    "preferenceJob":JSON.parse(data.preferredJob),

    "test":false,

    "experience":data.experience,

    "usertype":"jobseeker",

    "phonenumber":data.phonenumber,

    "resume":data.resume || null

}

    let data1=await model.create(formdata)

    if(data1){

        return true

    }

    else{

        throw new Error('error')

    }

}


 

modelservice.pushemployee=async(data)=>{

    let model=await dbModel.employee()
    const hashedPassword = await bcrypt.hash(data.password, 10)
    data.password=hashedPassword
    let data1=await model.insertOne(data)
    if(data1){

        return true

    }

    else{

        throw new Error('error')

    }

}


 

modelservice.login=async(data)=>{

    let jobseekerlogin= await dbModel.jobseeker()
    let user=await jobseekerlogin.findOne({email:data.email})
    console.log('user',user)
    if (user){
        isMatch = await bcrypt.compare(data.password, user.password);
        console.log('ismatch',isMatch)
        if (isMatch){
            const payload = {
            id: String(user._id),
            email: user.email
            };
            const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "5h" });
            let finaldata={}
            finaldata.payload=payload
            finaldata.token=token
            finaldata.user={email: user.email,fullname: user.fullname,usertype: user.usertype,userid:user._id,test:user.test}
            console.log(finaldata)
            return finaldata
        }

    }
    let employeedb=await dbModel.employee()
    let employee=await employeedb.findOne({email:data.email})
    if (employee){
        isMatch = await bcrypt.compare(data.password, employee.password);
        if (isMatch){
            const payload = {
            id: String(employee._id),
            email: employee.email
            };
            const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "5h" });
            let finaldata={}
            finaldata.payload=payload
            finaldata.token=token
            finaldata.user={email: employee.email,fullname: employee.fullname,usertype:employee.usertype,userid:employee._id}
            return finaldata
        }
    }

    throw new Error("invalid email or password")

}  



 

// modelservice.quiz = async (email) => { ... }

modelservice.quiz = async (email) => {
    console.log(email)
  try {
    const usermodel = await dbModel.jobseeker();
    const questionmodel = await dbModel.quiz();

    // find user 
    const user = await usermodel.findOne({ email });
    if (!user) {
      // explicit 404-like behavior for caller
      const e = new Error("User not found");
      e.code = 404;
      throw e;
    }

    // allSkills from user (ensure array)
    const allSkills = Array.isArray(user.skills) ? user.skills : [];
    console.log(allSkills,"allskills")
    // normalize score: support Map, plain object, or undefined
    let scoredSkills= [];

    if (user.score) {
      // If stored as a Map (Mongoose Map) it may behave like a Map / object.
      // We support Map (has .keys) and plain object.
      try {
        if (typeof user.score.keys === "function") {
          // Mongoose Map or native Map
          scoredSkills = Array.from(user.score.keys());
        } else if (typeof user.score === "object") {
          scoredSkills = Object.keys(user.score);
        }
      } catch (err) {
        // fallback empty
        scoredSkills = [];
      }
    }
    console.log(scoredSkills,"scoredskill")

    // skills that haven't been tested yet
    const untestedSkills = allSkills.filter((skill) => !scoredSkills.includes(skill));

    // if no untested skills, return empty list (or you can return some default)
    if (!untestedSkills.length) {
      return [];
    }

    // fetch quiz questions for those skills
    const questiondata = await questionmodel.find({ skill: { $in: untestedSkills } });
    console.log(questiondata)
    return questiondata || [];
  } catch (err) {
    // optional: preserve 404 code for callers
    throw err;
  }
};



 

// service: pushscore (atomic increments)
modelservice.pushscore = async (email, data) => {
  console.log("servicemodel");
  const usermodel = await dbModel.jobseeker();
  console.log("email", email);

  // sanity check input
  if (!data || typeof data.score !== "object") {
    throw new Error("Invalid data.score");
  }

  // Build $inc operations
  const incOps = {};
  for (const [skill, rawVal] of Object.entries(data.score || {})) {
    const n = Number(rawVal) || 0;
    if (n !== 0) {
      incOps[`score.${skill}`] = n;
    }
  }

  // If nothing to increment, just update test flag (if provided)
  if (Object.keys(incOps).length === 0) {
    const setOps = {};
    if (typeof data.test !== "undefined") setOps.test = data.test;
    const r = await usermodel.updateOne({ email }, { $set: setOps });
    console.log("update result (no inc):", r);
    if (r.matchedCount || r.modifiedCount) return true;
    throw new Error("error while update");
  }

  // Perform atomic update: increments + set test
  const update = { $inc: incOps };
  if (typeof data.test !== "undefined") update.$set = { test: data.test };

  const res = await usermodel.updateOne({ email }, update);
  console.log("atomic update result:", res);

  if (res && (res.matchedCount || res.modifiedCount || res.acknowledged)) {
    return true;
  } else {
    throw new Error("error while update");
  }
};


modelservice.getJobseekerProfile=async(email)=>{

    let usermodel=await dbModel.jobseeker()
    console.log('email',email)
    let user=await usermodel.findOne({email},{_id:0,fullname:1,email:1,skills:1,preferenceJob:1,score:1,experience:1,phonenumber:1,resume:1,linkedin:1,github:1,leetcode:1})
    console.log('user',user)
    if (user){

        return user
    }
    else{
        throw new Error('User not found')
    }

}

modelservice.updateJobseekerProfile=async(email,data)=>{

    let usermodel=await dbModel.jobseeker()
    console.log('email',data)
    let formdata={
        fullname:data.fullname,
        phonenumber:data.phonenumber,
        experience:data.experience,
        skills:JSON.parse(data.skills),
        preferenceJob:JSON.parse(data.preferredJob),
        linkedin:data.linkedin,
        github:data.github,
        leetcode:data.leetcode,
        resume:data.resume
    }
    console.log(formdata)
    let updateprofile=await usermodel.updateOne({email},{$set:formdata})
    console.log(updateprofile)

    if(updateprofile){

        return true

    }

}

modelservice.postjob=async(email,data)=>{
    let employeemodel=await dbModel.employee()
    let employeedata=await employeemodel.findOne({email})
    let postmodel=await dbModel.job()
    data.company=employeedata._id
    data.postedDate=new Date()
    console.log('data',data)
    let postjob=await postmodel.create(data)
    console.log('after',postjob)
    if (postjob){
        return true
    }
    else{
        throw new Error('error while creating')
    }
}

modelservice.getEmployeeProfile=async(email)=>{

    let usermodel=await dbModel.employee()
    console.log('email',email)
    let user=await usermodel.findOne({email},{_id:0,fullname:1,email:1,phonenumber:1,companyicon:1,linkedin:1,website:1,description:1,industry:1})
    console.log('user',user)
    if (user){

        return user
    }
    else{
        throw new Error('User not found')
    }

}

modelservice.updateEmployeeProfile=async(email,data)=>{

    let usermodel=await dbModel.employee()
    console.log('email',data)
    let formdata={
        fullname:data.fullname,
        phonenumber:data.phonenumber,
        industry:data.industry,
       website:data.website,
        description:data.description,
        linkedin:data.linkedin,
        website:data.website,
    }
    console.log(formdata)
    let updateprofile=await usermodel.updateOne({email},{$set:formdata})
    console.log(updateprofile)

    if(updateprofile){

        return true

    }

}

modelservice.gethomepagejobs = async () => {
  const jobModel = await dbModel.job();
  const employer=await dbModel.employee()
  const jobData = await jobModel
    .find({}, { title: 1, description: 1, location: 1, skills: 1, salary: 1 })
    .populate("company", "fullname")
    .limit(6);
    console.log('jobdata',jobData)
if (jobData){
  return jobData;}
  throw new Error('error in fetching the data')
};

modelservice.getjobdata=async(jobid)=>{
    const employer=await dbModel.employee()
    const jobmodel=await dbModel.job()
    const jobdata=await jobmodel.findById(jobid).populate("company", "fullname")
    if (jobdata){
        return jobdata
    }
    else{
        throw new Error('error while getting')
    }
}

modelservice.getjobuser=async(email)=>{
    const usermodel=await dbModel.jobseeker()
    const userdata=await usermodel.find({email},{_id:1,skills:1,score:1})
    if (userdata){
        return userdata
    }
    throw new Error('error while getting user')
}

modelservice.getalljobs=async()=>{
    const jobmodel=await dbModel.job()
        const employer=await dbModel.employee()
        const today = new Date();
  today.setHours(0, 0, 0, 0);
    const jobdata=await jobmodel.find({ endDate: { $gte: today } }).populate("company", "fullname")
        if (jobdata){
        return jobdata
    }
    throw new Error('error while getting user')
}

modelservice.postapplyjob=async(obj)=>{
    const applymodel=await dbModel.application()
        console.log(obj)
        obj.appliedAt=new Date()
        obj.status="Applied"

        const checkapply=await applymodel.find({job:obj.job,user:obj.user})
        if(checkapply.length>0){
            throw new Error('user already applied for this job')}
    const applypost=await applymodel.create(obj)
    return true
}

modelservice.getcompanies=async()=>{
    const companymodel=await dbModel.employee()
    const companydata=await companymodel.find({},{_id:1,fullname:1,companyicon:1,description:1,industry:1})
    if (companydata){
        return companydata
    }
    throw new Error('error while fetching')
}

modelservice.getonecompany=async(cid)=>{
    const companymodel=await dbModel.employee()
    console.log(cid)
    const companydata=await companymodel.findById(cid,{_id:1,fullname:1,companyicon:1,description:1,industry:1})
    console.log(companydata)
    if (companydata){
        return companydata
    }
    throw new Error('error while fetching')
}

modelservice.getcompanyjobs=async(cid)=>{
    const companymodel=await dbModel.employee()
    const jobmodel=await dbModel.job()
    const today = new Date();
  today.setHours(0, 0, 0, 0);
    const jobdata=await jobmodel.find({ endDate: { $gte: today } ,company:cid})
    console.log(jobdata)
    if (jobdata){
        return jobdata
    }
    throw new Error('error while fetching jobs')
}

modelservice.dashboardjob=async(email)=>{
    const usermodel=await dbModel.jobseeker()
    const companymodel=await dbModel.employee()
    const jobmodel=await dbModel.job()
    const userdata=await usermodel.find({email})
    const today = new Date();
  today.setHours(0, 0, 0, 0);
    const jobdata=await jobmodel.find({ endDate: { $gte: today } }).populate("company","fullname")
    const newuser=userdata[0]
    console.log(newuser)
    console.log(jobdata)
    const matches = jobdata.filter((job) =>
          job.skills.some(
            (skill) =>
              newuser.skills.includes(skill) &&
            (newuser.score.get(skill) || 0) >= (job.score[skill] || 0)
          )
        );
        console.log(matches)
        if(matches){
    return matches
}
    throw new Error('error while doing')
}

modelservice.getallapplication=async(email)=>{
    let usermodel=await dbModel.jobseeker()
    let employeemodel=await dbModel.employee()
    let jobmodel=await dbModel.job()
    let appmodel=await dbModel.application()
    let userdata=await usermodel.findOne({email},{_id:1})
    let appdata=await appmodel.find({user:userdata._id},{status:1,appliedAt:1}).populate({path: "job",select: "title",
        populate:{path: "company",select: "fullname"}})
    console.log('appdata',appdata)
    if (appdata){
        return appdata
    }
    throw new Error('error while fetching')
}

modelservice.getemployeedashboard=async(email)=>{
    try{
        let usermodel=await dbModel.jobseeker()
    let employeemodel=await dbModel.employee()
    let jobmodel=await dbModel.job()
    let appmodel=await dbModel.application()
    let employeedata=await employeemodel.findOne({email},{_id:1})
    let finaldata={"totalPost":0,activePost:0,interviewSchedule:[],oneDayApplications:0}
    let jobdata=await jobmodel.find({company:employeedata._id},{_id:1,endDate:1})
    finaldata.totalPost=jobdata.length
    let activepost=jobdata.filter((f)=> new Date().setHours(0, 0, 0, 0)<=new Date(f.endDate).setHours(0, 0, 0, 0));

    finaldata.activePost=activepost.length
    let jobid=jobdata.map((e)=>e._id)
    const today = new Date();
  today.setHours(0, 0, 0, 0);
    let updateinterviewover = await appmodel.updateMany(
  { interviewdatatime: { $lte: today } },
  { $set: { status: "Interview over" } }
);
    let appsdata=await appmodel.find({job:{$in:jobid}},{_id:1,appliedAt:1,interviewdatatime:1,status:1}).populate({ path: "job", select: "title" }).populate({ path: "user", select: "fullname" })
    console.log(appsdata)
    let onedayapp=appsdata.filter((e)=>new Date().setHours(0, 0, 0, 0)== new Date(e.appliedAt).setHours(0, 0, 0, 0))
    finaldata.oneDayApplications=onedayapp.length
    let interviewdata=appsdata.filter((e)=>e.status=="Interview scheduled")
    finaldata.interviewSchedule=interviewdata
    console.log('finaldata',finaldata)
    return finaldata
}
catch(err){
    throw new Error(err.message)
}
}

modelservice.totaljobs=async(email)=>{
    try{let employeemodel=await dbModel.employee()
    let jobmodel=await dbModel.job()
    let employeedata=await employeemodel.findOne({email},{_id:1})
    let jobdata=await jobmodel.find({company:employeedata._id},{_id:1,endDate:1,postedDate:1,title:1,salary:1,skills:1})
    return jobdata}
    catch(err){
    throw new Error(err.message)
}
}

modelservice.getapplicationuser=async(id)=>{
    try{
        let jobmodel=await dbModel.job()
        let finaldata={}
    let jobdata=await jobmodel.findById(id,{_id:1,title:1,postedDate:1,endDate:1})
    finaldata={...jobdata._doc}
    let appmodel=await dbModel.application()
    let usermodel=await dbModel.jobseeker()
    let jobapplication=await appmodel.find({job:id},{_id:1,status:1}).populate("user","_id fullname skills resume linkedin github")
    finaldata.application=jobapplication
    console.log(finaldata)
    return finaldata
}
    catch(err){
    throw new Error(err.message)
}
}

modelservice.updateapplication=async(id,obj)=>{
     let appmodel=await dbModel.application()
     let app=await appmodel.updateOne({_id:id},{$set:{status:obj.status}})
     if (app.modifiedCount>0){
        return true
     }
     else{
        throw new Error('error while update')
     }
}

modelservice.updateapplicationinterview=async()=>{
    let appmodel=await dbModel.application()
    let usermodel=await dbModel.jobseeker()
    let jobmodel=await dbModel.job()
    let app=await appmodel.find({status:"Interview Process"},{_id:1,status:1,interviewdatatime:1}).populate("user","fullname").populate("job","title")
    console.log(app)
    if(app){
        return app
    }
    else{
        throw new Error('error while fetching')
    }
}

modelservice.updateapplicationinterviewschedule=async(id,obj)=>{
     let appmodel=await dbModel.application()
     let app=await appmodel.updateOne({_id:id},{$set:{status:obj.status,interviewdatatime: new Date(obj.interviewdatatime)}})
     if (app.modifiedCount>0){
        return true
     }
     else{
        throw new Error('error while update')
     }
}

modelservice.getmessage=async(email)=>{
    try{
        let usermodel=await dbModel.jobseeker()
    let employeemodel=await dbModel.employee()
    let messagemodel=await dbModel.message()
    let data={}
    let userdata=await usermodel.find({},{email:1,fullname:1,_id:0})
    console.log(typeof userdata)
    let employeedata=await employeemodel.find({},{_id:0,email:1,fullname:1})
    const details = Array.isArray(userdata) ? userdata.slice() : [];
    if (Array.isArray(employeedata)) details.push(...employeedata);
    data.details=details
    let messagedata=await messagemodel.find({ $or: [{ sender: email }, { receiver: email }] })
    data.messages=messagedata
    console.log(data.messages)
    let unique=[]
    messagedata.forEach((e)=>{
        if(e.sender==email){
            unique.push(e.receiver)
        }
        else{
            unique.push(e.sender)
        }
    })
    data.unique=unique
    console.log(data)
    return data}
       catch(err){
    throw new Error(err.message)
} 
}

modelservice.postmessage=async(obj)=>{
    let messagemodel=await dbModel.message()
    obj.messageAt=new Date()
    let messagedata=await messagemodel.create(obj)
    if (messagedata) return true
    throw new Error('error while updating')
}

module.exports=modelservice



 