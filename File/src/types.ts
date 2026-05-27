export interface User {
  id: string;
  username: string;
  name: string;
  role: "student" | "teacher";
  points: number;
  badges: string[];
}

export interface Module {
  id: string;
  titleEn: string;
  titleNp: string;
  contentEn: string;
  contentNp: string;
  resourceType: "text" | "video" | "pdf";
  attachmentName?: string;
  duration: string;
  videoUrl?: string; // Local embeds or typical YouTube format
}

export interface Course {
  id: string;
  titleEn: string;
  titleNp: string;
  code: string;
  descriptionEn: string;
  descriptionNp: string;
  teacher: string;
  modules: Module[];
}

export interface QuizQuestion {
  id: string;
  questionEn: string;
  questionNp: string;
  options: string[];
  correctIndex: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  titleEn: string;
  titleNp: string;
  questions: QuizQuestion[];
}

export interface QuizScore {
  id: string;
  studentId: string;
  quizId: string;
  score: number;
  total: number;
  percentage: number;
  date: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  titleEn: string;
  titleNp: string;
  instructionsEn: string;
  instructionsNp: string;
  dueDate: string;
  maxMarks: number;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  solutionText: string;
  submissionDate: string;
  status: "submitted" | "graded";
  grade: string;
  teacherComment: string;
  aiAnalysis?: string;
}

export interface ForumComment {
  id: string;
  author: string;
  authorRole: "student" | "teacher";
  text: string;
  date: string;
}

export interface ForumPost {
  id: string;
  title: string;
  author: string;
  authorRole: "student" | "teacher";
  content: string;
  date: string;
  comments: ForumComment[];
}

export interface Announcement {
  id: string;
  sender: string;
  contentEn: string;
  contentNp: string;
  date: string;
}

export interface ChatMessage {
  id: string;
  author: string;
  text: string;
  date: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  username: string;
  points: number;
  badges: string[];
  quizzesTaken: number;
  avgScore: number;
  homeworkCount: number;
  attendance: number;
}
