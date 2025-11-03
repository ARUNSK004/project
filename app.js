var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var dbModel=require('./model/dbModel')
var cors=require('cors')
var indexRouter = require('./routes/index');
var app = express();
var quizcontroller=require('./controller/quizdb')
app.use(cors())
// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(async (req,res,next)=>{
  const model=await dbModel.connect()
   console.log(model)
   
  next()
})


app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use('/api/v1/quiz',async(req,res,next)=>{
  const model=await dbModel.quiz()
  console.log(1)
  try{
  const data=await model.insertMany([
  {
    "skill": "Python",
    "question": "What is a list comprehension in Python?",
    "options": [
      "A syntax to create a new list using an existing iterable",
      "A function to compress lists",
      "A loop that modifies tuples",
      "A type of dictionary"
    ],
    "answerIndex": 0
  },
  {
    "skill": "Python",
    "question": "Which keyword is used to define a function in Python?",
    "options": ["function", "def", "define", "lambda"],
    "answerIndex": 1
  },
  {
    "skill": "Java",
    "question": "Which SQL statement is used to extract data from a database?",
    "options": ["GET", "EXTRACT", "SELECT", "OPEN"],
    "answerIndex": 2
  },
  {
    "skill": "Ruby",
    "question": "What does the WHERE clause do?",
    "options": [
      "Sorts records in a table",
      "Filters records meeting a condition",
      "Deletes specific records",
      "Defines new columns"
    ],
    "answerIndex": 1
  },
  {
    "skill": "Ruby",
    "question": "Which command is used to display all documents in a collection?",
    "options": ["show collections", "find()", "db()", "display()"],
    "answerIndex": 1
  },
  {
    "skill": "AWS",
    "question": "What is the default port number for MongoDB?",
    "options": ["3306", "8080", "27017", "5432"],
    "answerIndex": 2
  }
])}
catch(err){
  console.log('data already inserted')
}
next()
})
app.use('/api/v1', indexRouter);

app.use(function(req, res, next) {
  next(createError(404));
});

app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});
app.listen(5000,()=>{
 console.log(__dirname)
})
module.exports = app;
