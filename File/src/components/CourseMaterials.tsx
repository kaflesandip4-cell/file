import React, { useState } from "react";
import { Course, Module, User } from "../types";
import { BookOpen, Video, FileText, Plus, CheckCircle, ExternalLink } from "lucide-react";

interface CourseMaterialsProps {
  courses: Course[];
  user: User;
  onAddModule: (courseId: string, moduleData: Partial<Module>) => void;
  lang: "en" | "np";
}

export default function CourseMaterials({ courses, user, onAddModule, lang }: CourseMaterialsProps) {
  const [selectedCourse, setSelectedCourse] = useState<Course>(courses[0] || null);
  const [activeModule, setActiveModule] = useState<Module | null>(
    courses[0]?.modules[0] || null
  );
  
  // Form State for Teacher
  const [showForm, setShowForm] = useState(false);
  const [titleEn, setTitleEn] = useState("");
  const [titleNp, setTitleNp] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [contentNp, setContentNp] = useState("");
  const [resourceType, setResourceType] = useState<"text" | "video">("text");
  const [attachmentName, setAttachmentName] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const handleCourseSelect = (course: Course) => {
    setSelectedCourse(course);
    setActiveModule(course.modules[0] || null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    
    onAddModule(selectedCourse.id, {
      titleEn,
      titleNp,
      contentEn,
      contentNp,
      resourceType,
      attachmentName: attachmentName || undefined,
      videoUrl: videoUrl || undefined
    });

    // Reset Form
    setTitleEn("");
    setTitleNp("");
    setContentEn("");
    setContentNp("");
    setAttachmentName("");
    setVideoUrl("");
    setShowForm(false);
  };

  return (
    <div id="course-materials-section" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT: Subjects List Selector */}
      <div className="lg:col-span-3 space-y-4">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          {lang === "en" ? "Select Subject" : "विषय चयन गर्नुहोस्"}
        </h3>
        <div className="space-y-2">
          {courses.map((course) => (
            <button
              key={course.id}
              id={`btn-course-${course.id}`}
              onClick={() => handleCourseSelect(course)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                selectedCourse?.id === course.id
                  ? "bg-indigo-50 border-indigo-200 dark:bg-indigo-950/40 dark:border-indigo-900 shadow-sm"
                  : "bg-white border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800"
              }`}
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  {course.code}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500">{course.teacher}</span>
              </div>
              <h4 className="font-semibold text-slate-800 dark:text-slate-200 mt-2">
                {lang === "en" ? course.titleEn : course.titleNp}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {lang === "en" ? course.descriptionEn : course.descriptionNp}
              </p>
            </button>
          ))}
        </div>

        {/* Teacher Action Button */}
        {user.role === "teacher" && (
          <button
            id="toggle-add-material-btn"
            onClick={() => setShowForm(!showForm)}
            className="w-full mt-4 flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {lang === "en" ? "Upload Study Notes" : "शैक्षिक सामग्री थप्नुहोस्"}
          </button>
        )}
      </div>

      {/* CENTER: Lesson Content & Viewer */}
      <div className="lg:col-span-6 space-y-6">
        {showForm && user.role === "teacher" ? (
          /* Teacher Upload Form */
          <form id="add-material-form" onSubmit={handleFormSubmit} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {lang === "en" ? "Add Learning Module for: " : "पाठ्य सामग्री थप्नुहोस्: "}
              <span className="text-indigo-600 dark:text-indigo-400">{lang === "en" ? selectedCourse?.titleEn : selectedCourse?.titleNp}</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {lang === "en" ? "Module Title (English)" : "शीर्षक (अंग्रेजी)"}
              </label>
              <input
                type="text"
                required
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 rounded-lg focus:outline-none focus:border-indigo-500"
                placeholder="e.g. Chemical Balancing Principles"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {lang === "en" ? "Module Title (Nepali)" : "शीर्षक (नेपाली)"}
              </label>
              <input
                type="text"
                required
                value={titleNp}
                onChange={(e) => setTitleNp(e.target.value)}
                className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 rounded-lg focus:outline-none focus:border-indigo-500"
                placeholder="उदा: रासायनिक ब्यालेन्सिङ नियम"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {lang === "en" ? "Resource Format" : "सामग्री प्रकार"}
                </label>
                <select
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value as "text" | "video")}
                  className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 rounded-lg focus:outline-none focus:border-indigo-500"
                >
                  <option value="text">{lang === "en" ? "Text Notes" : "पाठ नोटहरू"}</option>
                  <option value="video">{lang === "en" ? "Video Lesson" : "भिडियो क्लास"}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {lang === "en" ? "Mock PDF Attachment Name" : "संलग्न फाइल (Mock PDF)"}
                </label>
                <input
                  type="text"
                  value={attachmentName}
                  onChange={(e) => setAttachmentName(e.target.value)}
                  className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 rounded-lg focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. science_formulae_v1.pdf"
                />
              </div>
            </div>

            {resourceType === "video" && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {lang === "en" ? "Embedded Video URL (YouTube)" : "भिडियो लिङ्क"}
                </label>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 rounded-lg focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. https://www.youtube.com/embed/dQw4w9WgXcQ"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {lang === "en" ? "Tutorial Material Content (English)" : "तथ्य सामग्री (अंग्रेजी)"}
              </label>
              <textarea
                required
                rows={5}
                value={contentEn}
                onChange={(e) => setContentEn(e.target.value)}
                className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 rounded-lg focus:outline-none focus:border-indigo-500"
                placeholder="Explain the concepts in depth..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {lang === "en" ? "Tutorial Material Content (Nepali)" : "तथ्य सामग्री (नेपाली)"}
              </label>
              <textarea
                required
                rows={5}
                value={contentNp}
                onChange={(e) => setContentNp(e.target.value)}
                className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 rounded-lg focus:outline-none focus:border-indigo-500"
                placeholder="यहाँ विस्तृत व्याख्या लेख्नुहोस्..."
              />
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-sm transition-all"
              >
                {lang === "en" ? "Cancel" : "रद्द गर्नुहोस्"}
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-all"
              >
                {lang === "en" ? "Save Material" : "सुरक्षित गर्नुहोस्"}
              </button>
            </div>
          </form>
        ) : activeModule ? (
          /* Active Module Viewer */
          <div id="module-viewer" className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">
                  {lang === "en" ? selectedCourse?.titleEn : selectedCourse?.titleNp}
                </span>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
                  {lang === "en" ? activeModule.titleEn : activeModule.titleNp}
                </h2>
              </div>
              <div className="flex items-center gap-2 text-slate-400 shrink-0">
                <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-400">
                  {activeModule.duration}
                </span>
              </div>
            </div>

            {/* Embedded Lecture Video Segment */}
            {activeModule.videoUrl && (
              <div className="overflow-hidden rounded-xl bg-black aspect-video border border-slate-200 dark:border-slate-800 shadow-inner">
                <iframe
                  className="w-full h-full"
                  src={activeModule.videoUrl}
                  title="Sikshya Classroom Stream"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            )}

            {/* Core Reading content */}
            <div className="prose prose-slate dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 leading-relaxed text-sm whitespace-pre-line">
              {lang === "en" ? activeModule.contentEn : activeModule.contentNp}
            </div>

            {/* Attachment Segment */}
            {activeModule.attachmentName && (
              <div className="mt-6 flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 rounded-lg">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {activeModule.attachmentName}
                    </h4>
                    <span className="text-3xs text-slate-400 dark:text-slate-500">
                      {lang === "en" ? "Ready to download (Mock PDF)" : "डाउनलोडका लागि तयार"}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => alert(`Downloaded file: ${activeModule.attachmentName}`)}
                  className="p-2 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 hover:bg-slate-50 text-indigo-600 dark:text-indigo-400 text-xs font-semibold rounded-lg flex items-center gap-1 shadow-sm"
                >
                  <ExternalLink className="w-3 h-3" />
                  {lang === "en" ? "Download" : "डाउनलोड"}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-50 dark:bg-slate-900/40 p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="text-sm font-semibold text-slate-500 mt-4">
              {lang === "en" ? "No lesson module in this course yet." : "सामग्री थपिएको छैन।"}
            </h4>
          </div>
        )}
      </div>

      {/* RIGHT: Module Chapters Navigator */}
      <div className="lg:col-span-3 space-y-4">
        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-indigo-500" />
          {lang === "en" ? "Course Syllabus" : "पाठ्यक्रम अध्याय विवरण"}
        </h3>

        {selectedCourse ? (
          <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
            {selectedCourse.modules.map((mod, index) => (
              <button
                key={mod.id}
                id={`btn-module-${mod.id}`}
                onClick={() => setActiveModule(mod)}
                className={`w-full text-left p-3 rounded-lg border text-xs flex items-start gap-3 transition-all ${
                  activeModule?.id === mod.id
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-md dark:bg-indigo-600 dark:border-indigo-600"
                    : "bg-white border-slate-100 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                <div className={`mt-0.5 rounded p-1 shrink-0 ${
                  activeModule?.id === mod.id
                    ? "bg-indigo-500 text-white"
                    : "bg-slate-50 text-slate-400 dark:bg-slate-800"
                }`}>
                  {mod.videoUrl ? <Video className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                </div>
                <div className="flex-1 min-w-0">
                  <span className={`block font-mono text-3xs ${activeModule?.id === mod.id ? "text-indigo-200" : "text-slate-400 dark:text-slate-500"}`}>
                    {lang === "en" ? `CHAPTER ${index + 1}` : `अध्याय ${index + 1}`}
                  </span>
                  <p className="font-semibold truncate mt-0.5">
                    {lang === "en" ? mod.titleEn : mod.titleNp}
                  </p>
                  <p className={`text-3xs mt-1 ${activeModule?.id === mod.id ? "text-indigo-100" : "text-slate-400"}`}>
                    {mod.duration}
                  </p>
                </div>
                {activeModule?.id === mod.id && <CheckCircle className="w-4 h-4 text-white shrink-0" />}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-xs text-slate-400">{lang === "en" ? "Select a subject first" : "पहिले विषय रोज्नुहोस्"}</div>
        )}
      </div>

    </div>
  );
}
