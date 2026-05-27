import { useState } from "react";
import { User, LeaderboardEntry, QuizScore, Submission } from "../types";
import { Award, CheckCircle, TrendingUp, Users, Calendar, Download, ShieldCheck, HelpCircle } from "lucide-react";

interface DashboardStatsProps {
  user: User;
  leaderboard: LeaderboardEntry[];
  scores: QuizScore[];
  submissions: Submission[];
  lang: "en" | "np";
  onTriggerAIRecommendations: () => void;
  aiRecommendation: string;
  recommendationLoading: boolean;
}

export default function DashboardStats({
  user,
  leaderboard,
  scores,
  submissions,
  lang,
  onTriggerAIRecommendations,
  aiRecommendation,
  recommendationLoading,
}: DashboardStatsProps) {
  const [showCertificate, setShowCertificate] = useState(false);

  // Student Metrics
  const userStats = leaderboard.find((l) => l.id === user.id) || {
    points: user.points || 0,
    badges: user.badges || [],
    quizzesTaken: scores.length,
    avgScore: scores.length > 0 ? Math.round(scores.reduce((acc, c) => acc + c.percentage, 0) / scores.length) : 0,
    homeworkCount: submissions.length,
    attendance: 94
  };

  const pendingHomework = 1; // standard class task remaining

  // Cert Claiming Rule
  const canClaimCertificate = userStats.points >= 200;

  return (
    <div id="stats-dashboard-view" className="space-y-6">
      {/* Dynamic Stat Boxes matching the "Sleek Interface" Layout patterns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Points & Learning Progress Tracker */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-all">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">
            {lang === "en" ? "Learning Score" : "सिकाई अंक"}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-800 dark:text-slate-100">
              {userStats.points} XP
            </span>
            <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +150
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-indigo-600 h-full transition-all duration-300"
              style={{ width: `${Math.min(userStats.points / 5, 100)}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2">
            {lang === "en" ? "Level 4 Academic Rank" : "शैक्षिक दर्जा: तह ४"}
          </p>
        </div>

        {/* Quizzes Taken Panel */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-all">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">
            {lang === "en" ? "Quizzes Solved" : "पूरा गरेको परीक्षा"}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-800 dark:text-slate-100">
              {userStats.quizzesTaken}
            </span>
            <span className="text-xs text-slate-400">/ 3 Total</span>
          </div>
          <p className="text-[10px] text-indigo-600 dark:text-indigo-400 mt-2 font-semibold">
            {lang === "en" ? `Average Accuracy: ${userStats.avgScore}%` : `औसत नतिजा शुद्धता: ${userStats.avgScore}%`}
          </p>
        </div>

        {/* Attendance Rates */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-all">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">
            {lang === "en" ? "Class Attendance" : "कक्षा हाजिरी"}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-800 dark:text-slate-100">
              {userStats.attendance}%
            </span>
            <span className="text-xs text-emerald-500 font-semibold">{lang === "en" ? "High" : "उत्कृष्ट"}</span>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2">
            {lang === "en" ? "Active learning indicator" : "नियमित अध्ययन क्रियाकलाप"}
          </p>
        </div>

        {/* Core Assignment Callout */}
        <div className="bg-gradient-to-tr from-indigo-600 to-violet-700 p-5 rounded-2xl shadow-lg border border-indigo-500 text-white transition-all transform hover:-translate-y-0.5">
          <p className="text-xs font-bold text-indigo-100 uppercase tracking-widest mb-1">
            {lang === "en" ? "Practical Submissions" : "प्रयोगात्मक कार्य"}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold">
              {userStats.homeworkCount}
            </span>
            <span className="text-xs text-indigo-200">
              {lang === "en" ? "Completed" : "बुझाएको"}
            </span>
          </div>
          <div className="mt-3 text-[10px] bg-white/20 px-3 py-1.5 rounded-lg font-bold tracking-wider uppercase text-center">
            {lang === "en" ? "Academic Session 2026" : "शैक्षिक सत्र २०८३"}
          </div>
        </div>
      </div>

      {/* Main Core Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT: Analytical Chart and AI Study Recommender */}
        <div className="lg:col-span-8 space-y-6">
          {/* Custom Performance Chart with clean SVG styles */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              {lang === "en" ? "Weekly Socratic Learning Curves" : "साप्ताहिक शैक्षिक प्रदर्शन वक्ररेखा"}
            </h3>
            
            <div className="w-full h-48 bg-slate-50/60 dark:bg-slate-800/20 rounded-xl relative overflow-hidden flex items-end px-6 pb-6 gap-3 pt-6 border border-slate-100 dark:border-slate-800/80">
              {/* Daily dynamic columns */}
              {[
                { day: "Sun/आइत", amt: 40, active: false },
                { day: "Mon/सोम", amt: 55, active: false },
                { day: "Tue/मङ्गल", amt: 75, active: false },
                { day: "Wed/बुध", amt: 65, active: false },
                { day: "Thu/बिही", amt: 85, active: true },
                { day: "Fri/शुक्र", amt: 96, active: true }
              ].map((bar, i) => (
                <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity mb-1">
                    {bar.amt}%
                  </span>
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      bar.active 
                        ? "bg-indigo-600 dark:bg-indigo-500 shadow-md shadow-indigo-500/20" 
                        : "bg-slate-200 dark:bg-slate-800 group-hover:bg-slate-300"
                    }`}
                    style={{ height: `${bar.amt}%` }}
                  ></div>
                  <span className="text-[8px] text-slate-400 font-medium truncate mt-2 max-w-[50px]">
                    {bar.day}
                  </span>
                </div>
              ))}
              <div className="absolute top-2 right-3 text-[9px] font-semibold text-slate-400 uppercase">
                {lang === "en" ? "Daily engagement" : "दैनिक सक्रियता"}
              </div>
            </div>
          </div>

          {/* AI-based Recommendations Section */}
          <div className="bg-gradient-to-r from-indigo-50 to-indigo-100/40 dark:from-slate-900 dark:to-indigo-950/30 p-6 rounded-2xl border border-indigo-100/60 dark:border-indigo-900/40 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-600" />
                  {lang === "en" ? "Personalized AI Study Guide" : "एआई व्यक्तिगत अध्ययन सिफारिस"}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {lang === "en" ? "Get smart study topics powered by Gemini & your score reports." : "तपाईंको नतिजा विश्लेषण गरी एआईले नयाँ पाठहरू सिफारिस गर्छ।"}
                </p>
              </div>
              <button
                id="btn-ai-recommender"
                onClick={onTriggerAIRecommendations}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                {recommendationLoading ? (
                  <span className="animate-spin">⏳</span>
                ) : (
                  <span>✨ {lang === "en" ? "Generate Advisor" : "अपडेट गर्नुहोस्"}</span>
                )}
              </button>
            </div>

            {aiRecommendation ? (
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-indigo-100 dark:border-slate-800">
                <div className="prose prose-sm prose-slate dark:prose-invert text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {aiRecommendation}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 italic text-center py-4 bg-white/40 dark:bg-slate-900/20 rounded-xl">
                {lang === "en" ? "Click to analyze performance and generate study targets..." : "अध्ययन लक्ष्य सिफारिस पाउन माथिको बटनमा थिच्नुहोस्..."}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Student Badges list & Course Certificate claims */}
        <div className="lg:col-span-4 space-y-6">
          {/* Claim Certificate Segment */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 text-center">
            <div className="mx-auto w-12 h-12 bg-rose-50 dark:bg-rose-950/40 text-rose-600 rounded-2xl flex items-center justify-center">
              <Award className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100">
                {lang === "en" ? "Course Completion Certificate" : "कोर्स समाप्ति प्रमाणपत्र"}
              </h4>
              <p className="text-xs text-slate-400 mt-1 leading-snug">
                {lang === "en" ? "Requires at least 200 class XP points to claim an academic award." : "प्रमाणपत्र प्राप्त गर्न कम्तीमा २०० एक्सपी पोइन्ट पुर्याउनुपर्नेछ।"}
              </p>
            </div>

            {canClaimCertificate ? (
              <button
                id="claim-certificate-btn"
                onClick={() => setShowCertificate(!showCertificate)}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                {lang === "en" ? (showCertificate ? "Hide Certificate" : "Generate Course Certificate") : (showCertificate ? "प्रमाणपत्र लुकाउनुहोस्" : "प्रमाणपत्र जारी गर्नुहोस्")}
              </button>
            ) : (
              <div className="space-y-2">
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                  <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${(userStats.points / 200) * 100}%` }}></div>
                </div>
                <p className="text-[10px] text-amber-600 dark:text-amber-500 font-medium">
                  {lang === "en" 
                    ? `Locked: You need ${200 - userStats.points} more XP points.` 
                    : `ताल्चा लगाईएको छ: प्रमाणपत्र पाउन थप ${200 - userStats.points} अंक चाहिन्छ।`}
                </p>
              </div>
            )}
          </div>

          {/* Badges Section */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              {lang === "en" ? "Unlocked Badges" : "प्राप्त ब्याजहरू"}
            </h3>
            
            <div className="grid grid-cols-2 gap-3">
              {userStats.badges.map((badge, i) => (
                <div key={i} className="p-3 bg-indigo-50/50 dark:bg-slate-800/40 border border-indigo-100/30 dark:border-indigo-900/20 text-center rounded-xl space-y-1">
                  <div className="text-xl">🏆</div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{badge}</p>
                  <p className="text-[9px] text-slate-400">Class Award</p>
                </div>
              ))}
              {userStats.badges.length === 0 && (
                <p className="text-xs text-slate-400 col-span-2 text-center">No badges claimed yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Modal Certificate Frame if active */}
      {showCertificate && canClaimCertificate && (
        <div id="certificate-award-modal" className="p-6 bg-slate-900 text-white rounded-2xl border border-amber-500/40 relative overflow-hidden space-y-6 shadow-2xl">
          {/* Graphic Design */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>

          <div className="max-w-xl mx-auto border-4 border-double border-amber-600 p-8 text-center bg-slate-900/90 rounded-xl relative z-10 space-y-4">
            <div className="text-amber-500 text-3xl">🏅</div>
            
            <div>
              <span className="font-mono text-3xs text-slate-400 uppercase tracking-widest">SIKSHYA EDUCATIONAL LMS ACADEMY</span>
              <h2 className="text-2xl font-serif text-amber-500 mt-2 font-bold select-none">
                {lang === "en" ? "CERTIFICATE OF EXCELLENCE" : "उत्कृष्टताको प्रमाणपत्र"}
              </h2>
            </div>

            <p className="text-xs text-slate-300 italic">
              {lang === "en" 
                ? "This is proudly presented to" 
                : "यो प्रमाणपत्र गर्वका साथ प्रदान गरिन्छ"}
            </p>

            <h3 className="text-xl font-bold font-sans text-white border-b border-slate-700 pb-2 max-w-[280px] mx-auto uppercase">
              {user.name}
            </h3>

            <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
              {lang === "en" 
                ? "For outstanding contribution in science, gravity physics formulas comprehension, chemical equation resolution tests, and dynamic participation."
                : "कम्प्यूटर तथा विज्ञान, गुरुत्वाकर्षण भौतिक शास्त्र र रासायनिक प्रतिक्रिया समीकरण हल गर्ने परीक्षामा उच्च अंक र गौरवमय सहभागिता दर्साए बापत।"}
            </p>

            <div className="flex justify-between items-center pt-6 max-w-xs mx-auto text-center border-t border-slate-800">
              <div>
                <span className="block italic text-xs font-serif text-amber-600">Milan Sir</span>
                <span className="text-[9px] text-slate-500">{lang === "en" ? "Course Instructor" : "प्रशिक्षक शिक्षक"}</span>
              </div>
              <div className="w-12 h-12 border border-slate-800 rounded-full flex items-center justify-center text-xs font-mono text-amber-500/80">
                OFFICIAL
              </div>
              <div>
                <span className="block text-[10px] font-mono">2026-05-27</span>
                <span className="text-[9px] text-slate-500">{lang === "en" ? "Issue Date" : "जारी मिति"}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => {
                alert("Printing / Exporting certificate standard vector layout...");
                window.print();
              }}
              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-slate-900 rounded-lg text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {lang === "en" ? "Save as PDF / Print File" : "पिडिएफ सुरक्षित / प्रिन्ट गर्नुहोस्"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
