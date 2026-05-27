import React, { useState } from "react";
import { User, Assignment, Submission } from "../types";
import { BookOpen, Calendar, HelpCircle, CheckCircle, Award, Sparkles, Plus } from "lucide-react";

interface HomeworkSectionProps {
  user: User;
  assignments: Assignment[];
  submissions: Submission[];
  onUploadHomework: (assignmentId: string, solutionText: string) => void;
  onGradeHomework: (submissionId: string, grade: string, comment: string) => void;
  onAddAssignment: (assignmentData: { courseId: string; titleEn: string; titleNp: string; instructionsEn: string; instructionsNp: string; dueDate: string; maxMarks: number }) => void;
  lang: "en" | "np";
}

export default function HomeworkSection({
  user,
  assignments,
  submissions,
  onUploadHomework,
  onGradeHomework,
  onAddAssignment,
  lang,
}: HomeworkSectionProps) {
  // Submission dialog state
  const [activeAssignForSubmission, setActiveAssignForSubmission] = useState<Assignment | null>(null);
  const [solutionText, setSolutionText] = useState("");
  const [submittingLoader, setSubmittingLoader] = useState(false);

  // Teacher states
  const [showAddForm, setShowAddForm] = useState(false);
  const [courseId, setCourseId] = useState("c1");
  const [assignTitleEn, setAssignTitleEn] = useState("");
  const [assignTitleNp, setAssignTitleNp] = useState("");
  const [instrEn, setInstrEn] = useState("");
  const [instrNp, setInstrNp] = useState("");
  const [dueDate, setDueDate] = useState("2026-06-15");
  const [maxMarks, setMaxMarks] = useState(10);

  // Active submission selection for teacher grading
  const [activeSubForGrading, setActiveSubForGrading] = useState<Submission | null>(null);
  const [gradeInput, setGradeInput] = useState("");
  const [commentInput, setCommentInput] = useState("");

  const handleSubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!solutionText.trim()) return;
    setSubmittingLoader(true);
    await onUploadHomework(activeAssignForSubmission!.id, solutionText);
    setSolutionText("");
    setActiveAssignForSubmission(null);
    setSubmittingLoader(false);
    alert(lang === "en" ? "Homework submitted to AI grading buffer!" : "गृहकार्य सफलतापूर्वक बुझाइयो!");
  };

  const handleTeacherGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradeInput || !commentInput) return;
    onGradeHomework(activeSubForGrading!.id, gradeInput, commentInput);
    setActiveSubForGrading(null);
    setGradeInput("");
    setCommentInput("");
    alert("Grade submitted successfully!");
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    onAddAssignment({
      courseId,
      titleEn: assignTitleEn,
      titleNp: assignTitleNp,
      instructionsEn: instrEn,
      instructionsNp: instrNp,
      dueDate,
      maxMarks,
    });
    setAssignTitleEn("");
    setAssignTitleNp("");
    setInstrEn("");
    setInstrNp("");
    setShowAddForm(false);
    alert(lang === "en" ? "New assignment broadcasted to students!" : "नयाँ गृहकार्य पोस्ट गरियो!");
  };

  return (
    <div id="homework-workspace-view" className="space-y-6">
      {/* Dynamic Role Views */}
      {user.role === "student" ? (
        /* STUDENT STUDY WORKSPACE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Active Work Tracker */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              {lang === "en" ? "Pending Academic Assignments" : "बुझाउन बाँकी गृहकार्यहरू"}
            </h3>

            <div className="space-y-4">
              {assignments.map((as) => {
                const completedSub = submissions.find((s) => s.assignmentId === as.id && s.studentId === user.id);
                
                return (
                  <div key={as.id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] font-mono font-bold text-indigo-600 px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400">
                          {as.courseId === "c1" ? "SCIENCE" : "MATH"}
                        </span>
                        <h4 className="font-bold text-slate-800 dark:text-slate-100 mt-2">
                          {lang === "en" ? as.titleEn : as.titleNp}
                        </h4>
                      </div>
                      <span className="text-xs text-rose-500 font-semibold bg-rose-50 dark:bg-rose-950/40 dark:text-rose-400 px-3 py-1 rounded-lg">
                        {lang === "en" ? "Due Date" : "अन्तिम मिति"}: {as.dueDate}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl leading-relaxed whitespace-pre-wrap">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block text-2xs mb-1">TASK DETAILS:</span>
                      {lang === "en" ? as.instructionsEn : as.instructionsNp}
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-slate-50 dark:border-slate-800 text-xs">
                      <span className="text-slate-400 dark:text-slate-500 font-medium">
                        {lang === "en" ? "Total Points" : "पूर्णाङ्क"}: {as.maxMarks} MARKS
                      </span>

                      {completedSub ? (
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-full text-3xs font-semibold ${
                            completedSub.status === "graded" 
                              ? "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400" 
                              : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                          }`}>
                            {completedSub.status === "graded" 
                              ? `${lang === "en" ? "Graded" : "जाँचिएको"}: ${completedSub.grade}` 
                              : (lang === "en" ? "Submitted (Pending evaluation)" : "बुझाएको (जाँच्न बाँकी)")}
                          </span>
                        </div>
                      ) : (
                        <button
                          id={`btn-submit-hw-${as.id}`}
                          onClick={() => setActiveAssignForSubmission(as)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
                        >
                          {lang === "en" ? "Submit Homework Solution" : "गृहकार्य बुझाउनुहोस"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Submission Interactive Dialog Form */}
            {activeAssignForSubmission && (
              <form id="submission-input-form" onSubmit={handleSubSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-4 shadow-md">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <Sparkles className="text-indigo-600 animate-pulse" />
                    {lang === "en" ? "Student Answer Submission Worksheet" : "उत्तर बुझाउने पाना"}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveAssignForSubmission(null)}
                    className="text-slate-400 hover:text-slate-600 text-xs"
                  >
                    Cancel
                  </button>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-xs">
                  <span className="font-bold block text-[10px] text-slate-400">ASSIGNMENT QUESTION:</span>
                  <p className="mt-1 font-semibold text-slate-700 dark:text-slate-200">
                    {lang === "en" ? activeAssignForSubmission.instructionsEn : activeAssignForSubmission.instructionsNp}
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="block text-3xs font-bold text-slate-500 uppercase">Write Your Detailed Solution Step-by-Step</label>
                  <textarea
                    required
                    rows={6}
                    value={solutionText}
                    onChange={(e) => setSolutionText(e.target.value)}
                    placeholder="Provide your proof, physics formulas, equations or mathematical calculations here..."
                    className="w-full text-xs p-3 bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  <p className="text-[10px] text-indigo-500 font-semibold italic">
                    💡 Gemini AI will instantly review your step-by-step mathematical logic upon clicking submit!
                  </p>
                </div>

                <button
                  id="final-hw-submit-btn"
                  type="submit"
                  disabled={submittingLoader}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer"
                >
                  {submittingLoader ? "Scanning & evaluating equations with AI..." : (lang === "en" ? "Authorize AI & Submit Note" : "प्रमाणित र बुझाउनुहोस")}
                </button>
              </form>
            )}
          </div>

          {/* RIGHT: Student Grades Recap & AI advisor outputs */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-600" />
              {lang === "en" ? "My Gradebook & AI Feedback" : "मेरो परीक्षा पुस्तक र एआई समीक्षा"}
            </h3>

            <div className="space-y-4">
              {submissions.filter((s) => s.studentId === user.id).map((sub) => {
                const origAssign = assignments.find((a) => a.id === sub.assignmentId);
                
                return (
                  <div key={sub.id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h4 className="text-2xs uppercase text-slate-400 font-bold">SUBMITTED SOLUTION FOR:</h4>
                        <span className="font-semibold text-slate-800 dark:text-slate-100 text-xs">
                          {origAssign ? (lang === "en" ? origAssign.titleEn : origAssign.titleNp) : "Physics Calculations"}
                        </span>
                      </div>
                      <span className={`text-2xs font-bold px-2 py-0.5 rounded ${
                        sub.status === "graded" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                      }`}>
                        {sub.status === "graded" ? `${lang === "en" ? "Grade" : "श्रेणी"}: ${sub.grade}` : (lang === "en" ? "Pending" : "जाँच्न बाँकी")}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="text-[11px] font-mono text-slate-500 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg whitespace-pre-wrap">
                        {sub.solutionText}
                      </div>

                      {/* Sikshya AI evaluation report */}
                      {sub.aiAnalysis && (
                        <div className="p-4 bg-indigo-50/70 border border-indigo-100/40 dark:bg-slate-800 dark:border-slate-700 rounded-xl space-y-1">
                          <span className="text-[9px] font-mono text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1">
                            ✨ SIKSHYA AI MATH EVALUATOR
                          </span>
                          <p className="text-xs text-slate-700 dark:text-slate-300 italic leading-relaxed">
                            {sub.aiAnalysis}
                          </p>
                        </div>
                      )}

                      {/* Instructor actual commentary */}
                      {sub.status === "graded" && (
                        <div className="p-4 bg-emerald-50/40 border border-emerald-100/20 rounded-xl">
                          <span className="text-[9px] font-bold text-emerald-600 block">Milan Sir's Feedback:</span>
                          <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 font-medium italic">
                            "{sub.teacherComment}"
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {submissions.filter((s) => s.studentId === user.id).length === 0 && (
                <div className="p-12 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                  {lang === "en" ? "No homework solutions submitted yet." : "कुनै गृहकार्य सोलुसन अपलोड गरिएको छैन।"}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* TEACHER ADMINISTRATION BOARD */
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {lang === "en" ? "Student Submissions Assessment Terminal" : "विद्यार्थी गृहकार्य मुल्यांकन डेस्क"}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === "en" ? "Review student mathematical formulas with automated AI grading guidance." : "विद्यार्थीका प्रयोगात्मक सुत्रहरू एआई सहायताद्वारा जाँच तथा श्रेणीकरण गर्नुहोस्।"}
              </p>
            </div>

            <button
              id="show-add-assign-btn"
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-all shadow-md flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {lang === "en" ? "Add Homework File" : "गृहकार्य जारी गर्नुहोस्"}
            </button>
          </div>

          {/* Assign New Homework form */}
          {showAddForm && (
            <form id="add-assign-form" onSubmit={handleCreateAssignment} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
              <h4 className="font-bold text-slate-800 dark:text-slate-100">
                {lang === "en" ? "Create New Academic Challenge" : "नयाँ गृहकार्य कार्यदेश विवरण"}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Select Academic Course</label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  >
                    <option value="c1">Class 10 Science</option>
                    <option value="c2">Class 10 Mathematics</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Due Date</label>
                    <input
                      type="date"
                      required
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Maximum Marks</label>
                    <input
                      type="number"
                      required
                      value={maxMarks}
                      onChange={(e) => setMaxMarks(Number(e.target.value))}
                      className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Assignment Title (English)</label>
                  <input
                    type="text"
                    required
                    value={assignTitleEn}
                    onChange={(e) => setAssignTitleEn(e.target.value)}
                    placeholder="e.g. Calculate force with gravity details"
                    className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Assignment Title (Nepali)</label>
                  <input
                    type="text"
                    required
                    value={assignTitleNp}
                    onChange={(e) => setAssignTitleNp(e.target.value)}
                    placeholder="उदा: सुत्र प्रयोग गरी गुरुत्व बल पत्ता लगाउनुहोस्"
                    className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Assignment Instructions Text (English)</label>
                <textarea
                  required
                  rows={3}
                  value={instrEn}
                  onChange={(e) => setInstrEn(e.target.value)}
                  placeholder="Provide calculations criteria..."
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Assignment Instructions Text (Nepali)</label>
                <textarea
                  required
                  rows={3}
                  value={instrNp}
                  onChange={(e) => setInstrNp(e.target.value)}
                  placeholder="यहाँ नेपालीमा स्पष्ट अभ्यास प्रश्नहरू राख्नुहोस्..."
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white"
                />
              </div>

              <div className="flex gap-4 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-slate-100 rounded text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded text-xs shadow-sm"
                >
                  BroadCast Homework
                </button>
              </div>
            </form>
          )}

          {/* Submissions List & Evaluator Dashboard split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT: Core Submissions Feed */}
            <div className="lg:col-span-6 space-y-4">
              <span className="text-3xs uppercase font-bold text-slate-400 block tracking-wider">
                ACTIVE SUBMISSIONS QUEUE
              </span>

              <div className="space-y-3">
                {submissions.map((sub) => {
                  const origAssign = assignments.find((a) => a.id === sub.assignmentId);
                  
                  return (
                    <button
                      key={sub.id}
                      id={`btn-select-sub-${sub.id}`}
                      onClick={() => {
                        setActiveSubForGrading(sub);
                        setGradeInput(sub.grade || "");
                        setCommentInput(sub.teacherComment || "");
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-4 ${
                        activeSubForGrading?.id === sub.id
                          ? "bg-indigo-50 border-indigo-200 dark:bg-indigo-950/40 dark:border-indigo-900 shadow-sm"
                          : "bg-white border-slate-100 dark:bg-slate-900 dark:border-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-sm flex items-center justify-center shrink-0">
                        {sub.studentName.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{sub.studentName}</span>
                          <span className={`text-[9px] font-semibold px-2 py-0.5 rounded ${
                            sub.status === "graded" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                          }`}>
                            {sub.status === "graded" ? "Graded" : "Unsolved / Unchecked"}
                          </span>
                        </div>
                        <p className="text-2xs text-slate-400 font-medium truncate mt-1">
                          Task: {origAssign ? origAssign.titleEn : "General Science Worksheet"}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-mono line-clamp-1 mt-2">
                          {sub.solutionText}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Grading Tool with built-in AI Advice */}
            <div className="lg:col-span-6">
              {activeSubForGrading ? (
                <div id="active-grading-editor" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                    <span className="text-3xs uppercase font-black text-slate-400">STUDENT PROFILE EVALUATOR</span>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mt-1">
                      {activeSubForGrading.studentName}
                    </h3>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div>
                      <span className="text-3xs uppercase font-bold text-slate-500">Submitted Workspace Solutions:</span>
                      <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-lg font-mono text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap mt-1 border border-slate-100 dark:border-slate-750">
                        {activeSubForGrading.solutionText}
                      </div>
                    </div>

                    {/* Integrated AI Advice */}
                    {activeSubForGrading.aiAnalysis && (
                      <div className="bg-indigo-50/70 border border-indigo-100/40 dark:bg-slate-800 dark:border-indigo-900/30 p-4 rounded-xl space-y-1">
                        <span className="font-mono text-[9px] text-indigo-600 dark:text-indigo-400 font-bold block flex items-center gap-1">
                          ✨ SIKSHYA AI EVALUATION RECOMMENDATION
                        </span>
                        <p className="text-slate-700 dark:text-slate-300 text-2xs italic leading-relaxed whitespace-pre-wrap">
                          {activeSubForGrading.aiAnalysis}
                        </p>
                      </div>
                    )}

                    {/* Simple Grading form */}
                    <form onSubmit={handleTeacherGradeSubmit} className="space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Submit Grade Score :</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 10/10 or A+"
                            value={gradeInput}
                            onChange={(e) => setGradeInput(e.target.value)}
                            className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-3xs font-bold text-slate-500 uppercase mb-1">Feedback Comment :</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Great use of gravitational values."
                            value={commentInput}
                            onChange={(e) => setCommentInput(e.target.value)}
                            className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        id="grade-submit-btn"
                        type="submit"
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all"
                      >
                        Submit Grade & Award Student Points
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 p-12 text-center rounded-2xl">
                  <CheckCircle className="w-12 h-12 text-slate-300 mx-auto" />
                  <p className="text-slate-400 text-xs mt-4">
                    Select a student submission to evaluate, read Sokratis AI recommendation report, and assign grade scales instantly.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
