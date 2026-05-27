import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json({ limit: "50mb" }));

// Initialize Gemini SDK with User-Agent telemetry
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("GEMINI_API_KEY not found in environment. AI features will fallback to helpful static mock logic.");
}

// In-Memory Virtual Database
const db = {
  users: [
    { id: "u1", username: "milan_sir", name: "Milan Sir", password: "teacher123", role: "teacher", subject: "Science & Mathematics" },
    { id: "u2", username: "aayush_student", name: "Aayush Adhikari", password: "student123", role: "student", points: 450, badges: ["Quiz Whiz", "Homework Hero"] },
    { id: "u3", username: "kritika_student", name: "Kritika Sapkota", password: "student123", role: "student", points: 380, badges: ["Discussion Guru"] }
  ],
  courses: [
    {
      id: "c1",
      titleEn: "Class 10 Science",
      titleNp: "कक्षा १० विज्ञान",
      code: "SCI-10",
      descriptionEn: "Mastering Chemical Reactions, Physics Principles, and Living Ecosystems.",
      descriptionNp: "रासायनिक प्रतिक्रियाहरू, भौतिक विज्ञानका सिद्धान्तहरू र जीव र वातावरणको विस्तृत अध्ययन।",
      teacher: "Milan Sir",
      modules: [
        {
          id: "m1_1",
          titleEn: "Force and Gravity",
          titleNp: "बल र गुरुत्वाकर्षण",
          contentEn: "Gravity is a fundamental force of nature that attracts objects. Under Newton's Universal Law of Gravitation: F = G * (m1 * m2) / d^2. Earth's gravitational acceleration is roughly 9.8 m/s^2, which decreases as we go higher.",
          contentNp: "गुरुत्वाकर्षण प्रकृति को एक आधारभूत बल हो जसले वस्तुहरूलाई आकर्षित गर्दछ। न्यूटनको गुरुत्वाकर्षण वर्गीकरण नियम अनुसार: F = G * (m1 * m2) / d^2 हुन्छ। पृथ्वीको गुरुत्वाकर्षण प्रवेग ९.८ m/s^2 हुन्छ।",
          resourceType: "text",
          attachmentName: "force_notes_grade10.pdf",
          duration: "15 mins",
          videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ"
        },
        {
          id: "m1_2",
          titleEn: "Chemical Reactions",
          titleNp: "रासायनिक प्रतिक्रिया",
          contentEn: "Chemical reactions involve the breaking of bonds in reactants and formation of new bonds in products. They are classified into Combination, Decomposition, Displacement, and Acid-Base reactions. Always balance equations!",
          contentNp: "रासायनिक प्रतिक्रियामा अभिकारकहरूबीचको पुराना बन्डहरू टुट्ने र नयाँ बन्डहरू बन्ने गर्दछन्। यिनीहरू संयोजन, विच्छेदन, विस्थापन, र अम्ल-क्षार प्रतिक्रियामा विभाजित छन्।",
          resourceType: "text",
          attachmentName: "chemistry_practical_guide.pdf",
          duration: "20 mins",
          videoUrl: ""
        }
      ]
    },
    {
      id: "c2",
      titleEn: "Class 10 Mathematics",
      titleNp: "कक्षा १० गणित",
      code: "MATH-10",
      descriptionEn: "Algebraic equations, Trigonometry formulas, and Coordinate Geometry secrets.",
      descriptionNp: "बीजगणित समीकरणहरू, त्रिकोणमिति सुत्रहरू र निर्देशाङ्क ज्यामितिका सुत्रहरूको गहन अभ्यास।",
      teacher: "Milan Sir",
      modules: [
        {
          id: "m2_1",
          titleEn: "Arithmetic Progression & Series",
          titleNp: "अंकगणितीय श्रेणी",
          contentEn: "An arithmetic progression (AP) is a sequence of numbers where the difference of any two successive members is a constant. Formula: a_n = a + (n-1)d. Sum of n terms S_n = n/2 * [2a + (n-1)d].",
          contentNp: "अंकगणितीय श्रेणी (AP) यस्तो संख्याहरूको समूह हो जसको क्रमिक जोड वा अन्तर सधैं समान हुन्छ। सुत्र: a_n = a + (n-1)d र S_n = n/2 * [2a + (n-1)d]।",
          resourceType: "text",
          attachmentName: "AP_series_workbook.pdf",
          duration: "25 mins",
          videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ"
        }
      ]
    }
  ],
  quizzes: [
    {
      id: "q1",
      courseId: "c1",
      titleEn: "Physics Force & Gravity Quiz",
      titleNp: "बल र गुरुत्वाकर्षण परीक्षा",
      questions: [
        {
          id: "q1_1",
          questionEn: "What is the value of gravitational acceleration (g) on the surface of the Earth?",
          questionNp: "पृथ्वीको सतहमा गुरुत्व प्रवेगको मान कति हुन्छ?",
          options: ["9.8 m/s²", "6.67 × 10⁻¹¹ N m²/kg²", "1.6 m/s²", "10 m/s²"],
          correctIndex: 0
        },
        {
          id: "q1_2",
          questionEn: "How does acceleration due to gravity vary at the poles compared to the equator?",
          questionNp: "भूमध्यरेखाको तुलनामा ध्रुवहरूमा गुरुत्व प्रवेग कस्तो हुन्छ?",
          options: ["It is smaller", "It is larger", "It is exactly the same", "It is zero"],
          correctIndex: 1
        }
      ]
    },
    {
      id: "q2",
      courseId: "c1",
      titleEn: "Basic Chemical Reactions Quiz",
      titleNp: "आधारभूत रासायनिक प्रतिक्रिया हाजिरजवाफ",
      questions: [
        {
          id: "q2_1",
          questionEn: "What is the product of an Acid reacting with a Base?",
          questionNp: "अम्ल र क्षारबीच प्रतिक्रिया हुँदा के बन्दछ?",
          options: ["Oxygen + Hydrogen", "Hydrogen Gas", "Salt + Water", "Acid Solid"],
          correctIndex: 2
        }
      ]
    }
  ],
  quizScores: [
    { id: "score_1", studentId: "u2", quizId: "q1", score: 2, total: 2, percentage: 100, date: "2026-05-26" }
  ],
  assignments: [
    {
      id: "a1",
      courseId: "c1",
      titleEn: "Solve the Force Practice Exercises",
      titleNp: "बल तथा गुरुत्वाकर्षणका अभ्यासहरू हल गर्नुहोस्",
      instructionsEn: "Calculate the gravitational force of attraction between two objects with masses 50kg and 100kg kept 2 meters apart. G = 6.67e-11.",
      instructionsNp: "५० केजी र १०० केजी तौल भएका वस्तुहरू २ मिटर दूरीमा राख्दा उत्पन्न हुने गुरुत्वाकर्षण बल निकाल्नुहोस्। G = ६.६७e-११ मान्नुहोस्।",
      dueDate: "2026-06-15",
      maxMarks: 10
    }
  ],
  submissions: [
    {
      id: "sub_1",
      assignmentId: "a1",
      studentId: "u2",
      studentName: "Aayush Adhikari",
      solutionText: "F = G * (m1 * m2) / d^2\nF = 6.67e-11 * (50 * 100) / 4\nF = 6.67e-11 * 5000 / 4\nF = 6.67e-11 * 1250\nF = 8.3375e-8 Newtons.",
      submissionDate: "2026-05-27",
      status: "graded", // graded or submitted
      grade: "10/10",
      teacherComment: "Excellent step-by-step conversion! Standard accuracy achieved.",
      aiAnalysis: "Correct implementation of Newton's law of universal gravitation. 100% calculation accuracy."
    }
  ],
  forum: [
    {
      id: "f1",
      title: "How to balance complex chemical reactions quickly?",
      author: "Aayush Adhikari",
      authorRole: "student",
      content: "I always struggle with finding coefficients for complex organic reactions. Is there an algebraic approach that works for high school?",
      date: "2026-05-27",
      comments: [
        { id: "fc1", author: "Milan Sir", authorRole: "teacher", text: "Yes Aayush, you can assign variables a, b, c, d to the compounds and write simultaneous algebraic equations for each element (C, H, O, N). Let x=1 then solve the rest!", date: "2026-05-27" }
      ]
    },
    {
      id: "f2",
      title: "Announcement: Science Practical Class this Friday",
      author: "Milan Sir",
      authorRole: "teacher",
      content: "Please bring your chemistry workbooks this Friday. We will perform salt analysis and acid-base titrations in the school lab.",
      date: "2026-05-26",
      comments: []
    }
  ],
  announcements: [
    { id: "an1", sender: "Milan Sir", contentEn: "First term exam syllabus has been uploaded under Mathematics resources. Please study Algebra chapters.", contentNp: "प्रथम त्रैमासिक परीक्षाको पाठ्यक्रम गणित खण्डमा राखिएको छ। कृपया बीजगणित खण्ड अभ्यास गर्नुहोस्।", date: "2026-05-27" },
    { id: "an2", sender: "School Administration", contentEn: "School will be closed this Sunday due to National Cultural Holiday.", contentNp: "राष्ट्रिय सांस्कृतिक विदाको कारण यो आइतबार विद्यालय बन्द रहनेछ।", date: "2026-05-26" }
  ],
  liveChat: [
    { id: "ch1", author: "Aayush Adhikari", text: "Hello Milan Sir, did you check the science homework?", date: "14:20" },
    { id: "ch2", author: "Milan Sir", text: "Yes Aayush, I have graded yours! Fantastic mathematical solution to physics calculations.", date: "14:22" }
  ],
  attendance: [
    { studentId: "u2", studentName: "Aayush Adhikari", presentDays: 24, totalDays: 25, percentage: 96 },
    { studentId: "u3", studentName: "Kritika Sapkota", presentDays: 22, totalDays: 25, percentage: 88 }
  ]
};

// --- AUTH ENDPOINTS ---
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
  if (user) {
    res.json({ success: true, user: { id: user.id, username: user.username, name: user.name, role: user.role, points: user.points || 0, badges: user.badges || [] } });
  } else {
    res.status(401).json({ success: false, message: "Invalid Nepali/English credentials. Try milan_sir / teacher123 OR aayush_student / student123." });
  }
});

app.post("/api/auth/register", (req, res) => {
  const { username, name, password, role } = req.body;
  if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    return res.status(400).json({ success: false, message: "Username already registered." });
  }
  const newUser = {
    id: "u_" + Date.now(),
    username,
    name,
    password,
    role,
    points: role === "student" ? 100 : 0,
    badges: role === "student" ? ["Eager Learner"] : []
  };
  db.users.push(newUser);
  res.json({ success: true, user: newUser });
});

// --- COURSES ENDPOINTS ---
app.get("/api/courses", (req, res) => {
  res.json(db.courses);
});

app.post("/api/courses/module", (req, res) => {
  const { courseId, titleEn, titleNp, contentEn, contentNp, resourceType, attachmentName, videoUrl } = req.body;
  const course = db.courses.find(c => c.id === courseId);
  if (!course) return res.status(404).json({ message: "Course not found" });

  const newModule = {
    id: "m_" + Date.now(),
    titleEn,
    titleNp,
    contentEn,
    contentNp,
    resourceType: resourceType || "text",
    attachmentName: attachmentName || "",
    duration: "10 mins",
    videoUrl: videoUrl || ""
  };
  course.modules.push(newModule);
  res.json({ success: true, course });
});

// --- ASSIGNMENTS & HOMEWORK ---
app.get("/api/assignments", (req, res) => {
  res.json(db.assignments);
});

app.post("/api/assignments", (req, res) => {
  const { courseId, titleEn, titleNp, instructionsEn, instructionsNp, dueDate, maxMarks } = req.body;
  const newAssignment = {
    id: "a_" + Date.now(),
    courseId,
    titleEn,
    titleNp,
    instructionsEn,
    instructionsNp,
    dueDate,
    maxMarks: Number(maxMarks) || 10
  };
  db.assignments.push(newAssignment);
  res.json({ success: true, assignment: newAssignment });
});

app.get("/api/submissions", (req, res) => {
  res.json(db.submissions);
});

// Student Homework submission API
app.post("/api/submissions", async (req, res) => {
  const { assignmentId, studentId, studentName, solutionText } = req.body;
  
  // Award points to student for submission
  const student = db.users.find(u => u.id === studentId);
  if (student) {
    student.points = (student.points || 0) + 50;
  }

  // Automatic AI review option trigger via Gemini
  let aiReport = "AI assessment simulated: Solution uploaded correctly. Waiting for instructor's final grade.";
  if (ai) {
    try {
      const assignment = db.assignments.find(a => a.id === assignmentId);
      const prompt = `You are Sikshya AI, an elite educational system helper. 
Evaluate this student's homework submission against the original description. Provide your outcome as a concise 2-sentence summary in English & Nepali on the mathematical/scientific accuracy, suggest one improvement area or point out if it is perfectly correct.
Original assignment instructions: "${assignment ? assignment.instructionsEn : "Practice exercise"}"
Student solution text: "${solutionText}"`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      if (response && response.text) {
        aiReport = response.text.trim();
      }
    } catch (e) {
      console.error("Gemini homework evaluation failed:", e);
    }
  }

  const newSubmission = {
    id: "sub_" + Date.now(),
    assignmentId,
    studentId,
    studentName,
    solutionText,
    submissionDate: new Date().toISOString().split("T")[0],
    status: "submitted",
    grade: "",
    teacherComment: "",
    aiAnalysis: aiReport
  };

  db.submissions.push(newSubmission);
  res.json({ success: true, submission: newSubmission });
});

// Teacher Grades Homework
app.post("/api/submissions/grade", (req, res) => {
  const { submissionId, grade, teacherComment } = req.body;
  const submission = db.submissions.find(s => s.id === submissionId);
  if (submission) {
    submission.status = "graded";
    submission.grade = grade;
    submission.teacherComment = teacherComment;

    // Additional points for top grade
    if (grade.includes("10/") || grade.toLowerCase().includes("a+")) {
      const student = db.users.find(u => u.id === submission.studentId);
      if (student) {
        student.points = (student.points || 0) + 30;
        if (!student.badges.includes("High Achiever")) {
          student.badges.push("High Achiever");
        }
      }
    }
    return res.json({ success: true, submission });
  }
  res.status(404).json({ message: "Submission not found" });
});

// --- QUIZZES ---
app.get("/api/quizzes", (req, res) => {
  res.json(db.quizzes);
});

app.post("/api/quizzes", (req, res) => {
  const { courseId, titleEn, titleNp, questions } = req.body;
  const newQuiz = {
    id: "q_" + Date.now(),
    courseId,
    titleEn,
    titleNp,
    questions: questions || []
  };
  db.quizzes.push(newQuiz);
  res.json({ success: true, quiz: newQuiz });
});

app.get("/api/quizzes/scores", (req, res) => {
  res.json(db.quizScores);
});

app.post("/api/quizzes/submit", (req, res) => {
  const { studentId, quizId, score, total } = req.body;
  const percentage = Math.round((score / total) * 100);
  
  // Reward points
  const student = db.users.find(u => u.id === studentId);
  if (student) {
    student.points = (student.points || 0) + (score * 25);
    if (percentage === 100 && !student.badges.includes("Quiz Wizard")) {
      student.badges.push("Quiz Wizard");
    }
  }

  const newScore = {
    id: "score_" + Date.now(),
    studentId,
    quizId,
    score,
    total,
    percentage,
    date: new Date().toISOString().split("T")[0]
  };
  db.quizScores.push(newScore);
  res.json({ success: true, score: newScore });
});

// --- ANNOUNCEMENTS ---
app.get("/api/announcements", (req, res) => {
  res.json(db.announcements);
});

app.post("/api/announcements", (req, res) => {
  const { sender, contentEn, contentNp } = req.body;
  const newAnn = {
    id: "an_" + Date.now(),
    sender,
    contentEn,
    contentNp,
    date: new Date().toISOString().split("T")[0]
  };
  db.announcements.push(newAnn);
  res.json({ success: true, announcement: newAnn });
});

// --- DISCUSSIONS FORUM ---
app.get("/api/forum", (req, res) => {
  res.json(db.forum);
});

app.post("/api/forum", (req, res) => {
  const { title, author, authorRole, content } = req.body;
  const newPost = {
    id: "f_" + Date.now(),
    title,
    author,
    authorRole,
    content,
    date: new Date().toISOString().split("T")[0],
    comments: []
  };
  
  // Reward score points to students posting
  if (authorRole === "student") {
    const student = db.users.find(u => u.username === author);
    if (student) {
      student.points = (student.points || 0) + 15;
    }
  }

  db.forum.push(newPost);
  res.json({ success: true, post: newPost });
});

app.post("/api/forum/comment", (req, res) => {
  const { forumId, author, authorRole, text } = req.body;
  const thread = db.forum.find(f => f.id === forumId);
  if (!thread) return res.status(404).json({ message: "Thread not found" });

  const newComment = {
    id: "fc_" + Date.now(),
    author,
    authorRole,
    text,
    date: new Date().toISOString().split("T")[0]
  };
  
  if (authorRole === "student") {
    const student = db.users.find(u => u.username === author);
    if (student) {
      student.points = (student.points || 0) + 10;
    }
  }

  thread.comments.push(newComment);
  res.json({ success: true, comment: newComment, thread });
});

// --- LIVE CHAT & DISCUSSIONS & SIKSHYA AI GURU ---
app.get("/api/chat", (req, res) => {
  res.json(db.liveChat);
});

app.post("/api/chat", async (req, res) => {
  const { author, text, targetRecipient } = req.body;
  
  const userChatId = "ch_" + Date.now();
  const newMsg = { id: userChatId, author, text, date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
  db.liveChat.push(newMsg);

  // If student is asking "Sikshya AI Guru", resolve reply
  if (targetRecipient === "Sikshya AI Guru" || text.toLowerCase().includes("@ai") || text.toLowerCase().includes("guru")) {
    let aiResponseText = "म तपाईंको सिकाइ साझेदार सिकिस्मा गुरु हुँ। म धेरै विषयहरू बुझ्न र सुल्झाउन मद्दत गर्न सक्छु! (I am Sikshya AI Guru. Let's make learning amazing together!)";
    
    if (ai) {
      try {
        const prompt = `You are "Sikshya AI Guru" (शिक्षा एआई गुरु), a beloved, warm, extremely knowledgeable high school teacher in Nepal.
Your goal is to answer student questions in a helpful, friendly educational manner.
The user is asking: "${text}"
Respond elegantly in a natural mix of Nepali and English (depending on user style), using encouragement. Give concrete explanations, formulas, or study guides suitable for Grade 10 SEE.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });

        if (response && response.text) {
          aiResponseText = response.text.trim();
        }
      } catch (err) {
        console.error("Sikshya AI Guru prompt error:", err);
      }
    } else {
      // Offline fallback text based on trigger words
      if (text.toLowerCase().includes("gravity") || text.toLowerCase().includes("गुरुत्वाकर्षण")) {
        aiResponseText = "गुरुत्वाकर्षण बल (Gravity Force) पृथ्वीले जुनसुकै वस्तुलाई आफ्नो केन्द्रतर्फ तान्ने बल हो। F = G * m1*m2 / d^2 सुत्र काम लाग्छ! (Gravity is the force that pulls things to the center of Earth. Use Newton's Gravitational equation!)";
      } else if (text.toLowerCase().includes("chemical") || text.toLowerCase().includes("प्रतिक्रिया")) {
        aiResponseText = "रासायनिक प्रतिक्रियामा नयाँ बन्ड बन्नेछ। समीकरण सन्तुलन गर्न सधैं क्रियाशील अणुहरूको कुल संख्या दुवैतर्फ बराबर पार्नुपर्छ। (Ensure total atoms are equal on reactant and product sides when balancing chemical equations!)";
      }
    }

    const aiMsg = {
      id: "ch_ai_" + Date.now(),
      author: "Sikshya AI Guru",
      text: aiResponseText,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    db.liveChat.push(aiMsg);
    return res.json({ success: true, original: newMsg, reply: aiMsg });
  }

  res.json({ success: true, original: newMsg });
});

// --- AI STUDY RECOMMENDATIONS ---
app.post("/api/ai/recommendations", async (req, res) => {
  const { studentId, lang } = req.body;
  const student = db.users.find(u => u.id === studentId);
  const scores = db.quizScores.filter(s => s.studentId === studentId);
  const submissions = db.submissions.filter(s => s.studentId === studentId);

  let statusSummary = "";
  if (student) {
    statusSummary += `Student Name: ${student.name}. Points: ${student.points}. Badges: ${student.badges.join(", ")}. `;
  }
  statusSummary += `Completed ${scores.length} quizzes. Average percentage: ${scores.reduce((acc, current) => acc + current.percentage, 0) / (scores.length || 1)}%. `;
  statusSummary += `Submitted ${submissions.length} science activities/homeworks. `;

  let recommendation = "सिफारिस: बल र गुरुत्वाकर्षण खण्ड थप अध्ययन गर्नुहोस्। (Recommendation: Recommended to review Force and chemical processes daily to boost score averages!)";
  
  if (ai) {
    try {
      const prompt = `You are a personalized AI Learning Mentor for Nepal's Secondary Education. 
Generate customized study recommendations based on this student performance record: "${statusSummary}"
Provide output in ${lang === "np" ? "Nepali language" : "English language"}. Give exact subjects to review (Force and gravity, series, chemistry equations), action steps (solve 3 MCQs, submit active homework), and encouraging advice. Limit to 3 clear, beautifully formatted bullet points.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      if (response && response.text) {
        recommendation = response.text.trim();
      }
    } catch (err) {
      console.error("AI Study Advisor failed:", err);
    }
  }

  res.json({ recommendation });
});

// --- LEADERBOARD & STATS ---
app.get("/api/leaderboard", (req, res) => {
  const students = db.users
    .filter(u => u.role === "student")
    .map(st => {
      const stScores = db.quizScores.filter(s => s.studentId === st.id);
      const subms = db.submissions.filter(s => s.studentId === st.id);
      return {
        id: st.id,
        name: st.name,
        username: st.username,
        points: st.points || 0,
        badges: st.badges || [],
        quizzesTaken: stScores.length,
        avgScore: stScores.length > 0 ? Math.round(stScores.reduce((sum, current) => sum + current.percentage, 0) / stScores.length) : 0,
        homeworkCount: subms.length,
        attendance: db.attendance.find(a => a.studentId === st.id)?.percentage || 90
      };
    })
    .sort((a, b) => b.points - a.points);
  res.json(students);
});

// --- FILE SYSTEM / SYSTEM ACTIONS ---
app.get("/api/attendance", (req, res) => {
  res.json(db.attendance);
});

// Create initial fallback for system startup
app.get("/api/status", (req, res) => {
  res.json({ live: true, time: new Date().toISOString() });
});

// Vite server setup & routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Sikshya API] Server is active at: http://0.0.0.0:${PORT}`);
  });
}

startServer();
