import React, { useState } from "react";
import { User, Quiz, QuizQuestion, QuizScore } from "../types";
import { HelpCircle, ChevronRight, Award, Plus, Trash, Check, X } from "lucide-react";

interface QuizzesProps {
  user: User;
  quizzes: Quiz[];
  scores: QuizScore[];
  onQuizSubmit: (scoreData: { quizId: string; score: number; total: number }) => void;
  onAddQuiz: (quizData: { courseId: string; titleEn: string; titleNp: string; questions: QuizQuestion[] }) => void;
  lang: "en" | "np";
}

export default function Quizzes({ user, quizzes, scores, onQuizSubmit, onAddQuiz, lang }: QuizzesProps) {
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  
  // MCQ Play states
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [answeredQuestions, setAnsweredQuestions] = useState<{ questionIndex: number; selected: number; correct: boolean }[]>([]);

  // Teacher Create Quiz states
  const [showAddForm, setShowAddForm] = useState(false);
  const [courseId, setCourseId] = useState("c1");
  const [titleEn, setTitleEn] = useState("");
  const [titleNp, setTitleNp] = useState("");
  
  // Question Builder fields
  const [qEn, setQEn] = useState("");
  const [qNp, setQNp] = useState("");
  const [opt0, setOpt0] = useState("");
  const [opt1, setOpt1] = useState("");
  const [opt2, setOpt2] = useState("");
  const [opt3, setOpt3] = useState("");
  const [correctIdx, setCorrectIdx] = useState(0);
  const [tempQuestions, setTempQuestions] = useState<QuizQuestion[]>([]);

  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setQuizFinished(false);
    setAnsweredQuestions([]);
  };

  const handleOptionClick = (idx: number) => {
    if (selectedOption !== null) return; // Prevent double trigger
    setSelectedOption(idx);
    
    const currentQ = activeQuiz!.questions[currentQuestionIndex];
    const isCorrect = idx === currentQ.correctIndex;
    
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    setAnsweredQuestions((prev) => [
      ...prev,
      { questionIndex: currentQuestionIndex, selected: idx, correct: isCorrect }
    ]);
  };

  const handleNext = () => {
    if (currentQuestionIndex + 1 < activeQuiz!.questions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
      // Trigger submission callback to server to update score & award points
      onQuizSubmit({
        quizId: activeQuiz!.id,
        score: score + (selectedOption === activeQuiz!.questions[currentQuestionIndex].correctIndex ? 1 : 0),
        total: activeQuiz!.questions.length
      });
    }
  };

  const handleAddQuestionTemp = () => {
    if (!qEn || !qNp || !opt0 || !opt1) {
      alert("Please fill question and at least two options!");
      return;
    }
    const newQ: QuizQuestion = {
      id: "temp_q_" + Date.now(),
      questionEn: qEn,
      questionNp: qNp,
      options: [opt0, opt1, opt2 || "N/A", opt3 || "N/A"].filter((o) => o !== ""),
      correctIndex: Number(correctIdx)
    };
    setTempQuestions([...tempQuestions, newQ]);
    
    // Reset question fields
    setQEn("");
    setQNp("");
    setOpt0("");
    setOpt1("");
    setOpt2("");
    setOpt3("");
    setCorrectIdx(0);
  };

  const handleSubmitNewQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempQuestions.length === 0) {
      alert("Please add at least 1 question to the quiz first!");
      return;
    }
    onAddQuiz({
      courseId,
      titleEn,
      titleNp,
      questions: tempQuestions
    });

    // Reset All Creator Form
    setTitleEn("");
    setTitleNp("");
    setTempQuestions([]);
    setShowAddForm(false);
  };

  return (
    <div id="quiz-system-section" className="space-y-6">
      
      {/* Quiz Playing modal interface if user is in quiz */}
      {activeQuiz ? (
        <div id="active-quiz-frame" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 lg:p-8 shadow-md">
          {/* Header */}
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
            <div>
              <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider">
                {lang === "en" ? "ACTIVE INTERACTIVE EXAM" : "सक्रिय परीक्षा कोठा"}
              </span>
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {lang === "en" ? activeQuiz.titleEn : activeQuiz.titleNp}
              </h2>
            </div>
            <button
              id="exit-quiz-btn"
              onClick={() => setActiveQuiz(null)}
              className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 dark:text-slate-400 text-xs rounded-lg transition-all"
            >
              {lang === "en" ? "Exit Quiz" : "परीक्षा छाड्नुहोस्"}
            </button>
          </div>

          {!quizFinished ? (
            /* Question Phase */
            <div className="space-y-6">
              <div className="flex justify-between text-xs font-semibold text-slate-400">
                <span>
                  {lang === "en" ? `Question ${currentQuestionIndex + 1} of ${activeQuiz.questions.length}` : `प्रश्न संख्या ${currentQuestionIndex + 1} / ${activeQuiz.questions.length}`}
                </span>
                <span>
                  {lang === "en" ? `Score: ${score}` : `कुल मिलाएको: ${score}`}
                </span>
              </div>

              {/* Progress Indicator */}
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all"
                  style={{ width: `${((currentQuestionIndex + 1) / activeQuiz.questions.length) * 100}%` }}
                ></div>
              </div>

              {/* The Question Text in English & Nepali */}
              <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-xl border border-slate-100 dark:border-slate-800">
                <h3 className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {activeQuiz.questions[currentQuestionIndex].questionEn}
                </h3>
                <h3 className="text-base text-slate-800 dark:text-slate-100 font-bold mt-2 leading-relaxed">
                  {activeQuiz.questions[currentQuestionIndex].questionNp}
                </h3>
              </div>

              {/* Option Choice buttons */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeQuiz.questions[currentQuestionIndex].options.map((option, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrectAnswer = idx === activeQuiz.questions[currentQuestionIndex].correctIndex;
                  
                  let optStyle = "bg-white border-slate-200 hover:bg-indigo-50/20 hover:border-indigo-200 text-slate-700 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-200";
                  if (selectedOption !== null) {
                    if (isCorrectAnswer) {
                      optStyle = "bg-green-50 border-green-300 text-green-800 dark:bg-green-950/40 dark:border-green-900 dark:text-green-200";
                    } else if (isSelected) {
                      optStyle = "bg-rose-50 border-rose-300 text-rose-800 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-200";
                    } else {
                      optStyle = "bg-slate-50 opacity-60 border-slate-100 text-slate-400 dark:bg-slate-800 dark:border-slate-800";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      id={`opt-btn-${idx}`}
                      onClick={() => handleOptionClick(idx)}
                      disabled={selectedOption !== null}
                      className={`p-4 rounded-xl border text-sm font-semibold text-left transition-all flex items-center justify-between ${optStyle}`}
                    >
                      <span>{option}</span>
                      {selectedOption !== null && isCorrectAnswer && (
                        <Check className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
                      )}
                      {selectedOption !== null && isSelected && !isCorrectAnswer && (
                        <X className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Action Button */}
              {selectedOption !== null && (
                <div className="flex justify-end pt-4">
                  <button
                    id="next-question-btn"
                    onClick={handleNext}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <span>{lang === "en" ? "Next Question" : "अर्को प्रश्न"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Results Screen */
            <div className="text-center py-8 space-y-6 max-w-md mx-auto">
              <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center text-3xl mx-auto animate-bounce">
                🏆
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  {lang === "en" ? "Quiz Completed!" : "परीक्षा फारम पूरा भयो!"}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {lang === "en" ? "Your score is successfully submitted to the gradebook." : "तपाईंको नतिजा सफलतापूर्वक शैक्षिक विवरणमा थपिएको छ।"}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/30 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                <span className="block text-[10px] uppercase font-bold text-slate-400">{lang === "en" ? "YOUR RESULTS" : "तपाईंको स्कोर"}</span>
                <span className="block text-4xl font-black text-indigo-600 mt-1">{score} / {activeQuiz.questions.length}</span>
                <span className="block text-xs font-semibold text-slate-500 mt-1">
                  {Math.round((score / activeQuiz.questions.length) * 100)}% Accuracy rate
                </span>
                <span className="inline-block mt-3 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 text-3xs px-2.5 py-1 rounded-full font-bold">
                  +{(score * 25)} XP Points Awarded
                </span>
              </div>

              <button
                id="back-quizzes-btn"
                onClick={() => setActiveQuiz(null)}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md transition-all cursor-pointer"
              >
                {lang === "en" ? "Back to All Quizzes" : "सबै परीक्षा सुचीमा जानुहोस्"}
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Quizzes browser listing & create form */
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {lang === "en" ? "Subject Assessments & MCQs" : "विषयगत बहुवैकल्पिक परीक्षा (MCQs)"}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === "en" ? "Test your knowledge and earn high ranks on the community leaderboard!" : "सिकाई सुधार्न परीक्षा दिनुहोस् र कक्षामा उत्कृष्ट बन्नुहोस्!"}
              </p>
            </div>
            {user.role === "teacher" && (
              <button
                id="show-add-quiz-form-btn"
                onClick={() => setShowAddForm(!showAddForm)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-all shadow-md flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {lang === "en" ? "Create New Quiz" : "परीक्षा सिर्जना गर्नुहोस"}
              </button>
            )}
          </div>

          {/* Teacher Creation Panel */}
          {showAddForm && user.role === "teacher" && (
            <form id="add-quiz-form" onSubmit={handleSubmitNewQuiz} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
              <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-500" />
                {lang === "en" ? "Interactive Quiz Creator" : "नयाँ बहुवैकल्पिक परीक्षा थप्नुहोस्"}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Select Subject Course</label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  >
                    <option value="c1">Class 10 Science & Mathematics</option>
                    <option value="c2">Class 10 Advanced Math</option>
                  </select>
                </div>
                <div>
                  <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Quiz Title (English)</label>
                  <input
                    type="text"
                    required
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    placeholder="e.g. Chemical Balance & Elements"
                    className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Quiz Title (Nepali)</label>
                  <input
                    type="text"
                    required
                    value={titleNp}
                    onChange={(e) => setTitleNp(e.target.value)}
                    placeholder="उदा: रासायनिक ब्यालेन्स हाजिरजवाफ"
                    className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              {/* Temporary Questions Sub-Form Builder */}
              <div className="bg-slate-50 dark:bg-slate-800/30 p-4 rounded-xl border border-slate-100 dark:border-slate-800 space-y-3">
                <span className="text-[10px] font-bold text-indigo-600 block uppercase">Step 2: Add Questions One-by-One</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={qEn}
                    onChange={(e) => setQEn(e.target.value)}
                    placeholder="Question in English"
                    className="w-full text-xs p-2 bg-white dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    type="text"
                    value={qNp}
                    onChange={(e) => setQNp(e.target.value)}
                    placeholder="प्रश्न नेपालीमा (उदा: विज्ञानको प्रतिक्रिया के हो?)"
                    className="w-full text-xs p-2 bg-white dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <input
                    type="text"
                    value={opt0}
                    onChange={(e) => setOpt0(e.target.value)}
                    placeholder="Option A (Required)"
                    className="w-full text-xs p-2 bg-white dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    type="text"
                    value={opt1}
                    onChange={(e) => setOpt1(e.target.value)}
                    placeholder="Option B (Required)"
                    className="w-full text-xs p-2 bg-white dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    type="text"
                    value={opt2}
                    onChange={(e) => setOpt2(e.target.value)}
                    placeholder="Option C"
                    className="w-full text-xs p-2 bg-white dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    type="text"
                    value={opt3}
                    onChange={(e) => setOpt3(e.target.value)}
                    placeholder="Option D"
                    className="w-full text-xs p-2 bg-white dark:bg-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>

                <div className="flex gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Correct Choice Index:</span>
                    <select
                      value={correctIdx}
                      onChange={(e) => setCorrectIdx(Number(e.target.value))}
                      className="text-xs p-1.5 border border-slate-200 rounded"
                    >
                      <option value={0}>Option A (0)</option>
                      <option value={1}>Option B (1)</option>
                      <option value={2}>Option C (2)</option>
                      <option value={3}>Option D (3)</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddQuestionTemp}
                    className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded"
                  >
                    + Add to Quiz List
                  </button>
                </div>

                {/* Sub-form listing items */}
                {tempQuestions.length > 0 && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-3xs text-slate-400 font-mono block">TEMP STAGED QUESTIONS ({tempQuestions.length})</span>
                    {tempQuestions.map((t, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs p-2 bg-indigo-50/50 dark:bg-slate-800 rounded">
                        <span className="truncate">{idx + 1}. {t.questionEn} / {t.questionNp}</span>
                        <button
                          type="button"
                          onClick={() => setTempQuestions(tempQuestions.filter((_, i) => i !== idx))}
                          className="text-xs text-rose-500 font-bold hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold"
                >
                  Save Full Quiz & Distribute
                </button>
              </div>
            </form>
          )}

          {/* Browser Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => {
              const quizScore = scores.find((s) => s.quizId === quiz.id);
              
              return (
                <div key={quiz.id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col justify-between space-y-4">
                  <div>
                    <span className="inline-block px-2 py-0.5 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 text-3xs font-mono rounded font-bold uppercase">
                      MCQ Assess / {quiz.courseId === "c1" ? "SCIENCE" : "MATH"}
                    </span>
                    <h4 className="font-bold text-slate-800 dark:text-slate-100 mt-2">
                      {lang === "en" ? quiz.titleEn : quiz.titleNp}
                    </h4>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      {quiz.questions.length} Exam Questions
                    </p>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800">
                    {quizScore ? (
                      <div className="text-xs">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono">
                          Completed: {quizScore.score}/{quizScore.total}
                        </span>
                        <p className="text-[10px] text-slate-400 mt-0.5">{quizScore.percentage}% Accuracy</p>
                      </div>
                    ) : (
                      <span className="text-amber-500 font-bold text-xs">{lang === "en" ? "Unsolved" : "बाँकी"}</span>
                    )}

                    <button
                      id={`start-quiz-${quiz.id}`}
                      onClick={() => startQuiz(quiz)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
                    >
                      {quizScore ? (lang === "en" ? "Retry" : "पुनः प्रयास") : (lang === "en" ? "Take Quiz" : "सुरु गर्नुहोस्")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
