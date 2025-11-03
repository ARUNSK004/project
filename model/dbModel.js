// import mongoose from 'mongoose'


 

const mongoose=require('mongoose')


 

const userschema= new mongoose.Schema({

    fullname:{type:String,required:true},

    email:{type:String,required:true,unique:true},

    password:{type:String,required:true},

    skills:{type:[String],required:true},

    preferenceJob:{type:[String],required:true},

    test:{type:Boolean},

    score: { type: Map, of: Number },

    experience:{type:String,required:true},

    resume:{type:[String]},

    usertype:{type:String},

    phonenumber:{type:String,required:true},
  linkedin: { type: String, default: null },   // or default: ''
  github:   { type: String, default: null },
  leetcode: { type: String, default: null }

},{collection:"jobseeker"})


 

const employeeschema= new mongoose.Schema({

    fullname:{type:String,required:true},

    email:{type:String,required:true,unique:true},

    password:{type:String,required:true},

    phonenumber:{type:String,required:true},

    description: {type:String,required:true},

  companyicon: {type:String},

  usertype:{type:String},

  industry: {type:String,required:true},
  linkedin: { type: String, default: null },   // or default: ''
  website:   { type: String, default: null },


 

},{collection:"employer"})


 

const jobschema= new mongoose.Schema({

    title:{type:String,required:true},

    salary:{type:String,required:true},

    skills:{type:[String],required:true},

    description:{type:String,required:true},

    preference:{type:String,required:true},

    experience:{type:String,required:true},

    location:{type:String,required:true},
    postedDate:{type:Date,required:true},
    endDate:{type:Date,required:true},

    score: { type: Map, of: Number },

    company:{type:mongoose.Schema.Types.ObjectId,ref:"employer",required:true},

},{collection:"jobpost"})


 

const quizschema=new mongoose.Schema({

    skill:{type:String,required:true},

    question:{type:String,required:true,unique:true},

    options:{type:[String],required:true},

    answerIndex:{type:Number,required:true}

},{collection:"quiz"})


 

const applicationschema=new mongoose.Schema({

    job:{type:mongoose.Schema.Types.ObjectId,ref:"jobpost",required:true},

    user:{type:mongoose.Schema.Types.ObjectId,ref:"jobseeker",required:true},
    appliedAt:{type:Date,required:true},
    status:{type:String},
    interviewdatatime:{type:Date}



},{collection:"application"})


const messageschema=new mongoose.Schema({
    sender:{type:String},
    receiver:{type:String},
    message:{type:String},
    messageAt:{type:Date}
})





 

const dbModel={};


 

dbModel.connect=async()=>{

    await mongoose.connect('mongodb://127.0.0.1:27017/jobnest',{useNewUrlParser:true,useUnifiedTopology:true}).then((res)=>{

    console.log('mongo db connected successfully....')

    return 'mongo db connected successfully....'

})

}


 

dbModel.jobseeker=async ()=>{

    const model=await mongoose.model("jobseeker",userschema)

    console.log('data')

    return model

}

dbModel.employee=async()=>{

    const model=await mongoose.model("employer",employeeschema)

    return model

}

dbModel.job=async()=>{

    console.log('working')

    const model=await mongoose.model("jobpost",jobschema)

    return model

}

dbModel.quiz=async()=>{

    const model=await mongoose.model("quiz",quizschema)

    return model

}

dbModel.application=async()=>{

    const model=await mongoose.model("application",applicationschema)

    return model

}


 

dbModel.file=async()=>{

    const model=await mongoose.model("file",fileschema)

    return model

}

dbModel.message=async()=>{
    const model=await mongoose.model('message',messageschema)
    return model
}

module.exports=dbModel