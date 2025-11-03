
 

const { model } = require('mongoose')
const { job } = require('../model/dbModel')
var modelservice=require('../model/service')


 

const service={}


 

service.signup=async(data)=>{

    console.log(data)

    if(data.usertype=="jobseeker"){

        let app=await modelservice.pushjobseeker(data)

        if(app){

            return true

        }

        else{

            throw new Error('error in signup')

        }

    }

    else{

        let app=await modelservice.pushemployee(data)

        if(app){

            return true

        }

        else{

            throw new Error('error in signup')

        }

    }


 

}


 

service.login=async (data)=>{

    console.log(2)

    let checkdata=await modelservice.login(data)

    if(checkdata){

        return checkdata

    }


 

}


 

service.quiz=async(email)=>{
    console.log(2)

    let checkdata=await modelservice.quiz(email)

    if(checkdata){

        return checkdata

    }

}


 

service.pushscore=async(email,data)=>{
    console.log('servicemodel')
    let checkdata=await modelservice.pushscore(email,data)
        console.log('checkdata')
    if (checkdata){

        return true

    }

}


service.getJobseekerProfile=async(email)=>{

    let profile=await modelservice.getJobseekerProfile(email)

    if(profile){

        return profile

    }

}

service.updateJobseekerProfile=async(email,data)=>{

    let updateprofile=await modelservice.updateJobseekerProfile(email,data)

    if(updateprofile){

        return true

    }

}

service.postjob=async(email,data)=>{
    let jobpost=await modelservice.postjob(email,data)
    if(jobpost){
        return true
    }
}

service.getEmployeeProfile=async(email)=>{

    let profile=await modelservice.getEmployeeProfile(email)

    if(profile){

        return profile

    }

}

service.updateEmployeeProfile=async(email,data)=>{

    let updateprofile=await modelservice.updateEmployeeProfile(email,data)

    if(updateprofile){

        return true

    }

}

service.gethomepagejobs=async()=>{
    let homejobs=await modelservice.gethomepagejobs()
    if (homejobs){
        return homejobs
    }

}

service.getjobdata=async(jobid)=>{
    let jobdata=await modelservice.getjobdata(jobid)
    if(jobdata){
        return jobdata
    }
}

service.getjobuser=async(email)=>{
    let userdata=await modelservice.getjobuser(email)
    if (userdata){
        return userdata
    }
}

service.getalljobs=async()=>{
    let jobdata=await modelservice.getalljobs()
    return jobdata && jobdata
}

service.postapplyjob=async(obj)=>{
    let apply=await modelservice.postapplyjob(obj)
    return apply&& true
}

service.getcompanies=async()=>{
    let company=await modelservice.getcompanies()
    return company && company
}

service.getonecompany=async(cid)=>{
    console.log('hello')
    let company=await modelservice.getonecompany(cid)
    return company && company
}

service.getcompanyjobs=async(cid)=>{
    let cjob=await modelservice.getcompanyjobs(cid)
    return cjob && cjob
}

service.dashboardjob=async(email)=>{
    let job=await modelservice.dashboardjob(email)
    return job && job
}

service.getallapplication=async(email)=>{
    let applications=await modelservice.getallapplication(email)
    return applications && applications
}


service.getemployeedashboard=async(email)=>{
    let dashboard=await modelservice.getemployeedashboard(email)
    return dashboard && dashboard
}

service.totaljobs=async(email)=>{
    let totaljob=await modelservice.totaljobs(email)
    return totaljob && totaljob
}
service.getapplicationuser=async(id)=>{
    let totalapplication=await modelservice.getapplicationuser(id)
    return totalapplication && totalapplication
}

service.updateapplication=async(id,obj)=>{
    let updateapp=await modelservice.updateapplication(id,obj)
    return updateapp && updateapp
}

service.updateapplicationinterview=async()=>{
    let updateapp=await modelservice.updateapplicationinterview()
    return updateapp && updateapp
}

service.updateapplicationinterviewschedule=async(id,obj)=>{
    let updateapp=await modelservice.updateapplicationinterviewschedule(id,obj)
    return updateapp && updateapp
}

service.getmessage=async(email)=>{
    let messagedata=await modelservice.getmessage(email)
    return messagedata && messagedata
}

service.postmessage=async(obj)=>{
    let messagedata=await modelservice.postmessage(obj)
    return messagedata && messagedata
}

module.exports=service