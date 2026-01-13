
import React from 'react';
import { Exam } from '../types';

interface SidebarProps {
  history: Exam[];
  onSelectExam: (exam: Exam) => void;
  onNewExam: () => void;
  currentExamId?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ history, onSelectExam, onNewExam, currentExamId }) => {
  return (
    <div className="w-64 h-screen bg-indigo-950 text-white flex flex-col fixed left-0 top-0 shadow-2xl z-20">
      <div className="p-6 flex items-center gap-3">
        {/* 'ap)' inspired logo: a stylized circle with a secret-revealing gap */}
        <div className="relative w-10 h-10 flex items-center justify-center">
          <div className="absolute inset-0 bg-indigo-500 rounded-xl rotate-12 opacity-20"></div>
          <div className="relative w-8 h-8 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg transform transition-transform hover:scale-110">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Stylized 'a' and 'p' merge that looks like an eye or a keyhole */}
              <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2.458 12C3.732 7.943 7.523 5 12 5C16.477 5 20.268 7.943 21.542 12C20.268 16.057 16.477 19 12 19C7.523 19 3.732 16.057 2.458 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              {/* The 'ap)' parenthesis slash */}
              <path d="M15 12L19 12" stroke="white" strokeWidth="2" strokeLinecap="round" className="opacity-50" />
            </svg>
          </div>
        </div>
        <h1 className="text-xl font-black tracking-tighter italic">ap<span className="text-indigo-400">)</span>hub</h1>
      </div>

      <div className="px-4 mb-4">
        <button 
          onClick={onNewExam}
          className="w-full bg-indigo-600 hover:bg-indigo-500 transition-all py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold shadow-lg active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Generate New
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2">
        <div className="px-4 py-2 text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em]">
          Archived Leaks
        </div>
        {history.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-indigo-300/40 italic">
            No papers found
          </div>
        ) : (
          <div className="space-y-1">
            {history.map((exam) => (
              <button
                key={exam.id}
                onClick={() => onSelectExam(exam)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-all flex flex-col gap-1 group ${
                  currentExamId === exam.id 
                    ? 'bg-indigo-900/50 text-white ring-1 ring-indigo-500/50' 
                    : 'text-indigo-200 hover:bg-indigo-900/30'
                }`}
              >
                <span className={`font-bold truncate ${currentExamId === exam.id ? 'text-indigo-300' : ''}`}>{exam.title}</span>
                <div className="flex justify-between items-center opacity-50 text-[10px]">
                  <span>{new Date(exam.date).toLocaleDateString()}</span>
                  <span className="bg-indigo-950 px-1.5 py-0.5 rounded border border-indigo-800 uppercase tracking-tighter">Verified</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-indigo-900 mt-auto bg-black/20">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-xs font-black shadow-inner">
            AP
          </div>
          <div className="text-xs">
            <p className="font-bold text-indigo-100">Anonymous Prep</p>
           
          </div>
        </div>
      </div>
    </div>
  );
};
