
import React, { useState } from 'react';
import { Exam, QuestionType } from '../types';

interface ExamDashboardProps {
  exam: Exam;
}

export const ExamDashboard: React.FC<ExamDashboardProps> = ({ exam }) => {
  const [revealAnswers, setRevealAnswers] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});

  const handleMcqSelect = (questionId: string, option: string) => {
    setUserAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
        <div>
          <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full mb-3 uppercase tracking-wider">
            Practice Exam
          </span>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">{exam.title}</h2>
          <p className="text-slate-500 mt-1 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {new Date(exam.date).toLocaleDateString(undefined, { dateStyle: 'long' })}
            <span className="mx-2">•</span>
            {exam.questions.length} Questions
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setRevealAnswers(!revealAnswers)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all shadow-lg active:scale-95 ${
              revealAnswers
              ? "bg-slate-900 text-white hover:bg-slate-800"
              : "bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-200"
            }`}
          >
            {revealAnswers ? (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                </svg>
                Hide Answers
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                Reveal Answers
              </>
            )}
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {exam.questions.map((q, idx) => (
          <div key={q.id} className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500 group-hover:bg-emerald-400"></div>
            
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-500 font-bold text-sm">
                  {idx + 1}
                </span>
                <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${
                  q.type === QuestionType.MCQ ? 'bg-blue-50 text-blue-600' :
                  q.type === QuestionType.SHORT ? 'bg-emerald-50 text-emerald-600' :
                  'bg-purple-50 text-purple-600'
                }`}>
                  {q.type}
                </span>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-slate-800 leading-relaxed mb-6">
              {q.question}
            </h3>

            {q.type === QuestionType.MCQ && q.options && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                {q.options.map((option, oIdx) => {
                  const isSelected = userAnswers[q.id] === option;
                  const isCorrect = option === q.answer;
                  
                  return (
                    <button
                      key={oIdx}
                      disabled={revealAnswers}
                      onClick={() => handleMcqSelect(q.id, option)}
                      className={`text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3 ${
                        revealAnswers
                        ? isCorrect
                          ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                          : isSelected
                            ? "bg-red-50 border-red-200 text-red-900"
                            : "bg-slate-50 border-slate-100 text-slate-400"
                        : isSelected
                          ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                          : "bg-white border-slate-100 hover:border-slate-300 text-slate-700"
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                        isSelected ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-200"
                      }`}>
                        {String.fromCharCode(65 + oIdx)}
                      </div>
                      {option}
                      {revealAnswers && isCorrect && (
                         <svg className="w-5 h-5 ml-auto text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {(q.type === QuestionType.SHORT || q.type === QuestionType.ESSAY) && !revealAnswers && (
              <div className="mb-6">
                <textarea
                  rows={q.type === QuestionType.ESSAY ? 6 : 3}
                  placeholder="Type your answer here for self-grading..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-slate-400"
                ></textarea>
              </div>
            )}

            {revealAnswers && (
              <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="p-6 bg-slate-900 rounded-2xl text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Correct Answer</span>
                  </div>
                  <p className="font-medium text-lg mb-4">{q.answer}</p>
                  
                  <div className="h-px bg-slate-800 my-4"></div>
                  
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-500 block mb-1">Explanation</span>
                      <p className="text-slate-400 text-sm leading-relaxed">{q.explanation}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="mt-16 text-center border-t border-slate-200 pt-10">
        <p className="text-slate-400 text-sm italic">
          StudyGenie AI uses advanced reasoning to generate academic-level questions. Use these results for practice and revision purposes.
        </p>
      </div>
    </div>
  );
};
