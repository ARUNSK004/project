import axios from "axios";

import React, { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";
interface SkillsProps {
  newSkills: string[]; 
}
const Quiz: React.FC<SkillsProps> = ({ newSkills }: SkillsProps) => {

    const [quizquestions,setQuizquestions]=useState<string[]>([])

    const [score,setScore]=useState<Record<string, number>>({})

    const [totalquestions,setTotalquestions]=useState<any>({})

    const [answer,setAnswer]=useState<Record<number, number>>({})

    const navigate=useNavigate();

    var userdata:any=localStorage.getItem("user")      

    userdata=JSON.parse(userdata)
const token = localStorage.getItem("token");
    useEffect( () => {

        const fetchdata=async()=>{

        const quizresponse=await await axios.get("http://localhost:5000/api/v1/quiz", {
  headers: { Authorization: `Bearer ${token}` }
});


        console.log(quizresponse)

        const quizQuestions: any[] = [];

      const totalCounts:any = {};

      const initialScore:any = {};

        quizresponse.data.forEach((q:any)=>{

                console.log(q)

                quizQuestions.push(q);

                initialScore[q.skill] = 0;

                totalCounts[q.skill] = (totalCounts[q.skill] || 0) + 1;

        })

        setQuizquestions(quizQuestions);

        setTotalquestions(totalCounts);

        setScore(initialScore);

    }

    fetchdata()

},[userdata.email,newSkills]);

function checkAnswer(e:any,index:number){

    setAnswer({...answer,[index]:e.target.value})

}

function finalscore(updatedScore: Record<string, number>) {

    const scorecopy: Record<string, number> = {};

    Object.keys(updatedScore).forEach((skill) => {

        const answered = updatedScore[skill] || 0;

        const total = totalquestions[skill] || 1;

        scorecopy[skill] = Math.round((answered / total) * 100);

    });

    setScore(scorecopy);

    console.log('Final Score:', scorecopy);
    return scorecopy;

}

async function handlesubmit(){

    const newScore: Record<string, number> = {...score};

    quizquestions.forEach((q:any,index:number)=>{

        if(q.answerIndex === Number(answer[index])){

            newScore[q.skill] = (newScore[q.skill] || 0) + 1;

        }

    });

    let score1=await finalscore(newScore);
    console.log(score1)
    const res = await axios.put("http://localhost:5000/api/v1/quiz",{ score: score1, test: true },{headers: {Authorization: `Bearer ${token}`,
    },
  }
);

    if (res.status==200){

    setScore({})

    setTotalquestions({})

    setAnswer({})

    setQuizquestions([])

    navigate('/jobseeker-dashboard')}

}

    return (

       <>

  <div className="container-fluid vh-100 p-0 bg-light">

    <div className="row h-100 m-0">

      <div className="col-md-6 d-none d-md-flex flex-column justify-content-center align-items-center p-5" style={{ backgroundColor: '#FFC107' }}>

        <div className="text-center">

          <img

            src="https://d8it4huxumps7.cloudfront.net/uploads/images/login/login-img-2.png?d=734x734"

            alt="Quiz Illustration"

            className="img-fluid"

            style={{ maxWidth: '400px' }}

          />

          <h2 className="mt-4 text-white">Skill Assessment</h2>

          <p className="text-white">Test your knowledge in your selected skills!</p>

        </div>

      </div>

      <div className="col-md-6 d-flex flex-column justify-content-center align-items-center p-5">

        <div className="w-100" style={{ maxWidth: '600px' }}>

          <h3 className="mb-4 text-center">Quiz ({quizquestions.length} Questions)</h3>

          {quizquestions.map((q: any, index) => (

            <div key={index} className="card mb-4 shadow-sm">

              <div className="card-body">

                <h5 className="card-title">{q.question}</h5>

                <div className="d-flex flex-column">

                  {q.options.map((option: string, optIndex: number) => (

                    <div className="form-check mb-2" key={optIndex}>

                      <input

                        className="form-check-input"

                        type="radio"

                        name={`question-${index}`}

                        id={`q${index}-opt${optIndex}`}

                        value={optIndex}

                        onChange={(e) => checkAnswer(e, index)}

                      />

                      <label className="form-check-label" htmlFor={`q${index}-opt${optIndex}`}>

                        {option}

                      </label>

                    </div>

                  ))}

                </div>

              </div>

            </div>

          ))}

          <button className="btn btn-primary w-100 mb-3" onClick={handlesubmit}>

            Submit Quiz

          </button>

        </div>

      </div>

    </div>

  </div>

</>

    )

}

export default Quiz;