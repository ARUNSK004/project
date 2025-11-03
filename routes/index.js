var express = require('express');
require("dotenv").config();
var auth=require('../middleware/auth')
var router = express.Router();
const { upload } = require('../middleware/upload');
var servicemodel=require('../service/serviceModel')


 

router.post('/signup',upload.fields([{ name: "resume", maxCount: 1 },{ name: "companyicon", maxCount: 1 },]),async (req,res,next)=>{

  try{
    const body = req.body;
    const files = req.files;
    console.log(files,body)
    const resumeFile = files.resume && files.resume[0] ? files.resume[0] : null;
    const iconFile = files.companyicon && files.companyicon[0] ? files.companyicon[0] : null;
    if(body.usertype=="jobseeker"){
      body.resume=resumeFile.filename
    }
    else{
      body.companyicon=iconFile.filename
    }

    let data=await servicemodel.signup(body)
    res.status(200).send("data posted")

  }

  catch(err){
    console.log(err.message)
    res.status(400).send(err.message)

  }
})


 

router.post('/login',async(req,res,next)=>{

  try{

    let data=await servicemodel.login(req.body)

    res.status(200).send(data)

  }

  catch(err)

  {
    console.log(err.message)
    res.status(404).send(err.message)

  }

})

router.get('/quiz',auth,async(req,res,next)=>{

  try{
    let data=await servicemodel.quiz(req.user.email)
    console.log(data)

    res.status(200).send(data)

  }

  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)

  }

})


 

router.put('/quiz',auth,async(req,res,next)=>{

  try{
    console.log(req.body)
    let data=await servicemodel.pushscore(req.user.email,req.body)
    console.log(1234567890)

    res.status(200).send('quiz done')

  }

  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)

  }

})

router.get('/jobseeker-profile',auth,async(req,res,next)=>{
  try{
    let data=await servicemodel.getJobseekerProfile(req.user.email)
    res.status(200).send(data)
  }
  catch(err){
    res.status(404).send(err.message)
  }

})

router.put('/jobseeker-profile',auth,upload.fields([{ name: "resume", maxCount: 1 },{ name: "companyicon", maxCount: 1 },]),async(req,res,next)=>{
  try{
    const body = req.body;
    const files = req.files;
    const resumeFile = files.resume && files.resume[0] ? files.resume[0] : null;
    body.resume=resumeFile.filename
    let data=await servicemodel.updateJobseekerProfile(req.user.email,body)
    res.status(200).send('profile updated')
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }

})

router.post('/post-job',auth,async(req,res,next)=>{
  try{
    let data=await servicemodel.postjob(req.user.email,req.body)
    res.status(200).send('job post successfully')
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})
 
router.get('/employee-profile',auth,async(req,res,next)=>{
  try{
    let data=await servicemodel.getEmployeeProfile(req.user.email)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }

})

router.put('/employee-profile',auth,async(req,res,next)=>{
  try{
    let data=await servicemodel.updateEmployeeProfile(req.user.email,req.body)
    res.status(200).send('profile updated')
  }
  catch(err){
    res.status(404).send(err.message)
  }

})

router.get('/homepage-jobs',async(req,res,next)=>{
  try{
    let data=await servicemodel.gethomepagejobs()
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send('error while update')
  }
})

router.get('/apply-job/:jid',async(req,res,next)=>{
  try{
    let data=await servicemodel.getjobdata(req.params.jid)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send('error')
  }
})

router.get('/apply-jobdetail',auth,async(req,res,next)=>{
  try{
    let data=await servicemodel.getjobuser(req.user.email)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send('error')
  }
})

router.get('/jobs',async(req,res,next)=>{
  try{
    let data=await servicemodel.getalljobs()
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send('error while fetching')
  }
})

router.post('/apply-job',async(req,res,next)=>{
  try{
    let data=await servicemodel.postapplyjob(req.body)
    res.status(200).send('apply successfully')
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

router.get('/getcompanies',async(req,res,next)=>{
  try{
    let data=await servicemodel.getcompanies()
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send('error while fetching')
  }
})

router.get('/getonecompany/:cid',async(req,res,next)=>{
  try{
    console.log('helo world',req.params.cid)
    let data=await servicemodel.getonecompany(req.params.cid)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

router.get('/getcompanyjobs/:cid',async(req,res,next)=>{
  try{
    let data=await servicemodel.getcompanyjobs(req.params.cid)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

router.get('/dashboardjob',auth,async(req,res,next)=>{
  try{
    let data=await servicemodel.dashboardjob(req.user.email)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

router.get('/my-application',auth,async(req,res,next)=>{
  try{let data=await servicemodel.getallapplication(req.user.email)
  res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})


router.get('/employer-dashboard',auth,async(req,res,next)=>{
  try{
    let data=await servicemodel.getemployeedashboard(req.user.email)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

router.get('/totaljobs',auth,async(req,res,next)=>{
  try{
    let data=await servicemodel.totaljobs(req.user.email)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

router.get('/applicationjobuserdetails/:id',async (req,res,next) => {
  try{
    let data=await servicemodel.getapplicationuser(req.params.id)
    res.status(200).send(data)
  }
    catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

router.put('/application/:id',async(req,res,next)=>{
  try{
    let data=await servicemodel.updateapplication(req.params.id,req.body)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

router.get('/interview-candidates',async(req,res,next)=>{
    try{
    let data=await servicemodel.updateapplicationinterview()
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

router.put('/applicationinterviewschedule/:id',async(req,res,next)=>{
   try{
    let data=await servicemodel.updateapplicationinterviewschedule(req.params.id,req.body)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

router.get('/messages',auth,async(req,res,next)=>{
   try{
    let data=await servicemodel.getmessage(req.user.email)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

router.post('/messages',async(req,res,next)=>{
   try{
    let data=await servicemodel.postmessage(req.body)
    res.status(200).send(data)
  }
  catch(err){
    console.log(err.message)
    res.status(404).send(err.message)
  }
})

module.exports = router;


 