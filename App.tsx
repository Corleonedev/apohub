
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { FileUpload } from './components/FileUpload';
import { ExamDashboard } from './components/ExamDashboard';
import { ExamSettings, ExamCustomization } from './components/ExamSettings';
import { Exam, FileData } from './types';
import { generateExamFromContent } from './geminiService';

const App: React.FC = () => {
  const [history, setHistory] = useState<Exam[]>([]);
  const [currentExam, setCurrentExam] = useState<Exam | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<FileData[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [examSettings, setExamSettings] = useState<ExamCustomization>({
    questionCount: 15,
    questionTypes: {
      mcq: 60,
      short: 30,
      essay: 10
    },
    difficulty: 'medium'
  });
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const savedHistory = localStorage.getItem('studygenie_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }

    const savedFileMetadata = localStorage.getItem('studygenie_file_metadata');
    if (savedFileMetadata) {
      try {
        const metadata = JSON.parse(savedFileMetadata);
        const filesWithoutData = metadata.map((file: any) => ({
          name: file.name,
          type: file.type,
          data: null
        }));
        setSelectedFiles(filesWithoutData);
      } catch (e) {
        console.error("Failed to load file metadata", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('studygenie_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    const fileMetadata = selectedFiles.map(file => ({
      name: file.name,
      type: file.type
    }));
    localStorage.setItem('studygenie_file_metadata', JSON.stringify(fileMetadata));
  }, [selectedFiles]);

  const handleFilesSelected = (files: FileData[]) => {
    setSelectedFiles(currentFiles => {
      const updatedFiles = [...currentFiles];

      files.forEach(newFile => {
        const existingIndex = updatedFiles.findIndex(
          existingFile => existingFile.name === newFile.name
        );

        if (existingIndex !== -1) {
          updatedFiles[existingIndex] = newFile;
        } else {
          updatedFiles.push(newFile);
        }
      });

      return updatedFiles;
    });
  };

  const handleFileRemoved = (index: number) => {
    setSelectedFiles(currentFiles => currentFiles.filter((_, i) => i !== index));
  };

  const generateExam = async () => {
    if (selectedFiles.length === 0) return;

    const filesWithoutData = selectedFiles.filter(file => !file.data);
    if (filesWithoutData.length > 0) {
      setError(`Please re-upload the following files: ${filesWithoutData.map(f => f.name).join(', ')}`);
      return;
    }

    setIsGenerating(true);
    setError(null);
    try {
      const newExam = await generateExamFromContent(selectedFiles, examSettings);
      setHistory(prev => [newExam, ...prev]);
      setCurrentExam(newExam);
      setSelectedFiles([]);
    } catch (err: any) {
      console.error("Failed to generate exam:", err);
      setError(err.message || "Failed to generate exam. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const startNew = () => {
    setCurrentExam(null);
    setSelectedFiles([]);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar 
        history={history} 
        onSelectExam={setCurrentExam} 
        onNewExam={startNew}
        currentExamId={currentExam?.id}
      />
      
      <main className="flex-1 ml-64 p-8 transition-all">
        {currentExam ? (
          <div className="animate-in fade-in duration-700">
            <ExamDashboard exam={currentExam} />
          </div>
        ) : (
          <div className="max-w-5xl mx-auto pt-12">
            <div className="mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-emerald-600 text-xs font-bold uppercase tracking-widest mb-6 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                AI-Powered Study Assistant
              </div>
              <h1 className="text-6xl font-black text-slate-900 tracking-tight mb-4 leading-none">
                Generate <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Smart Practice</span> Exams
              </h1>
              <p className="text-xl text-slate-500 max-w-2xl leading-relaxed font-medium">
                ap<span className="italic">)</span>hub uses advanced AI to transform your study materials into comprehensive mock exams. Master your subjects with intelligent questions tailored to your content.
              </p>
            </div>

            <FileUpload
              onFilesSelected={handleFilesSelected}
              onFileRemoved={handleFileRemoved}
              isGenerating={isGenerating}
              currentFiles={selectedFiles}
            />

            <ExamSettings
              customization={examSettings}
              onCustomizationChange={setExamSettings}
              isVisible={showSettings}
              onToggleVisibility={() => setShowSettings(!showSettings)}
            />

            {error && (
              <div className="max-w-4xl mx-auto mt-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}

            <div className="max-w-4xl mx-auto mt-8 flex justify-end">
              <button
                disabled={selectedFiles.length === 0 || isGenerating}
                onClick={generateExam}
                className={`group flex items-center gap-3 px-10 py-5 rounded-2xl font-black text-lg transition-all shadow-xl active:scale-95 ${
                  selectedFiles.length === 0 || isGenerating
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                  : "bg-emerald-700 text-white hover:bg-emerald-600 shadow-emerald-200"
                }`}
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin h-6 w-6 text-indigo-400" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Decrypting Files...
                  </>
                ) : (
                  <>
                    <svg className="w-6 h-6 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                    Generate Prep Paper
                  </>
                )}
              </button>
            </div>

            <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { title: "AI Content Analysis", desc: "Transform your notes, textbooks, and study materials into comprehensive practice questions using advanced AI.", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
                { title: "Personalized Learning", desc: "Get questions that match your study materials and learning style for better understanding and retention.", icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" },
                { title: "Detailed Explanations", desc: "Receive comprehensive answers with explanations to help you understand concepts and improve your knowledge.", icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" }
              ].map((feature, i) => (
                <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={feature.icon} />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-3">{feature.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
