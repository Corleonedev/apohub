import React, { useState, useEffect } from 'react';

export interface ExamCustomization {
  questionCount: number;
  questionTypes: {
    mcq: number;
    short: number;
    essay: number;
  };
  difficulty: 'easy' | 'medium' | 'hard' | 'custom';
  customDifficulty?: {
    easy: number;
    medium: number;
    hard: number;
  };
}

interface ExamSettingsProps {
  customization: ExamCustomization;
  onCustomizationChange: (customization: ExamCustomization) => void;
  isVisible: boolean;
  onToggleVisibility: () => void;
}

export const ExamSettings: React.FC<ExamSettingsProps> = ({
  customization,
  onCustomizationChange,
  isVisible,
  onToggleVisibility
}) => {
  const [tempCustomization, setTempCustomization] = useState<ExamCustomization>(customization);

  useEffect(() => {
    setTempCustomization(customization);
  }, [customization]);

  const updateCustomization = (updates: Partial<ExamCustomization>) => {
    const newCustomization = { ...tempCustomization, ...updates };
    setTempCustomization(newCustomization);
    onCustomizationChange(newCustomization);
  };

  const handleQuestionTypeChange = (type: keyof ExamCustomization['questionTypes'], value: number) => {
    const currentTotal = tempCustomization.questionTypes.mcq + tempCustomization.questionTypes.short + tempCustomization.questionTypes.essay;
    const remaining = currentTotal - tempCustomization.questionTypes[type];
    const newValue = Math.min(100, Math.max(0, value));

    if (remaining + newValue > 100) {
      const scale = (100 - newValue) / remaining;
      const newQuestionTypes = { ...tempCustomization.questionTypes };
      (Object.keys(newQuestionTypes) as Array<keyof typeof newQuestionTypes>).forEach(key => {
        if (key !== type) {
          newQuestionTypes[key] = Math.round(newQuestionTypes[key] * scale);
        } else {
          newQuestionTypes[key] = newValue;
        }
      });

      const total = Object.values(newQuestionTypes).reduce((sum: number, val: number) => sum + val, 0);
      if (total !== 100) {
        newQuestionTypes.mcq = newQuestionTypes.mcq + (100 - total);
      }

      updateCustomization({ questionTypes: newQuestionTypes });
    } else {
      updateCustomization({
        questionTypes: {
          ...tempCustomization.questionTypes,
          [type]: newValue
        }
      });
    }
  };

  const handleQuestionCountChange = (type: keyof ExamCustomization['questionTypes'], count: number) => {
    const newCount = Math.max(0, count);

    const currentCounts = getQuestionTypeBreakdown();
    const newTotalNeeded = (currentCounts.mcqCount - (type === 'mcq' ? currentCounts.mcqCount - newCount : 0)) +
                          (currentCounts.shortCount - (type === 'short' ? currentCounts.shortCount - newCount : 0)) +
                          (currentCounts.essayCount - (type === 'essay' ? currentCounts.essayCount - newCount : 0)) +
                          newCount;

    const updatedTotal = Math.max(tempCustomization.questionCount, newTotalNeeded, 5);

    if (updatedTotal !== tempCustomization.questionCount) {
      updateCustomization({ questionCount: updatedTotal });
    }

    const percentage = Math.round((newCount / updatedTotal) * 100);
    handleQuestionTypeChange(type, percentage);
  };

  const getQuestionTypeBreakdown = () => {
    const { questionCount, questionTypes } = tempCustomization;
    const mcqCount = Math.round((questionTypes.mcq / 100) * questionCount);
    const shortCount = Math.round((questionTypes.short / 100) * questionCount);
    const essayCount = questionCount - mcqCount - shortCount;

    return { mcqCount, shortCount, essayCount };
  };

  const { mcqCount, shortCount, essayCount } = getQuestionTypeBreakdown();

  return (
    <div className="max-w-4xl mx-auto mt-8">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div
          className="flex items-center justify-between p-6 cursor-pointer hover:bg-slate-50 transition-colors"
          onClick={onToggleVisibility}
        >
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
            </svg>
            <h3 className="text-xl font-bold text-slate-900">Exam Settings</h3>
            <span className="text-sm text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
              Customize your practice exam
            </span>
          </div>
          <svg
            className={`w-5 h-5 text-slate-400 transition-transform ${isVisible ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {isVisible && (
          <div className="px-6 pb-6 space-y-8 animate-in slide-in-from-top-2 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Number of Questions
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    value={tempCustomization.questionCount}
                    onChange={(e) => updateCustomization({ questionCount: parseInt(e.target.value) })}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>5</span>
                    <span className="font-semibold text-emerald-600">{tempCustomization.questionCount}</span>
                    <span>50</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Difficulty Level
                  </label>
                  <div className="flex gap-2">
                    {(['easy', 'medium', 'hard'] as const).map((level) => (
                      <button
                        key={level}
                        onClick={() => updateCustomization({ difficulty: level })}
                        className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          tempCustomization.difficulty === level
                            ? 'bg-emerald-600 text-white shadow-lg'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4 md:col-span-2 lg:col-span-1">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Question Types
                  </label>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-slate-600">Multiple Choice</span>
                          <span className="text-xs font-semibold text-blue-600">{tempCustomization.questionTypes.mcq}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={tempCustomization.questionTypes.mcq}
                          onChange={(e) => handleQuestionTypeChange('mcq', parseInt(e.target.value))}
                          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="mt-2">
                          <input
                            type="number"
                            min="0"
                            value={mcqCount}
                            onChange={(e) => handleQuestionCountChange('mcq', parseInt(e.target.value) || 0)}
                            className="w-full px-2 py-1 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Count"
                          />
                        </div>
                      </div>
                      <div className="text-center pt-6">
                        <div className="text-lg font-bold text-blue-600">{mcqCount}</div>
                        <div className="text-xs text-blue-700">questions</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-slate-600">Short Answer</span>
                          <span className="text-xs font-semibold text-emerald-600">{tempCustomization.questionTypes.short}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={tempCustomization.questionTypes.short}
                          onChange={(e) => handleQuestionTypeChange('short', parseInt(e.target.value))}
                          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="mt-2">
                          <input
                            type="number"
                            min="0"
                            value={shortCount}
                            onChange={(e) => handleQuestionCountChange('short', parseInt(e.target.value) || 0)}
                            className="w-full px-2 py-1 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            placeholder="Count"
                          />
                        </div>
                      </div>
                      <div className="text-center pt-6">
                        <div className="text-lg font-bold text-emerald-600">{shortCount}</div>
                        <div className="text-xs text-emerald-700">questions</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-slate-600">Essay</span>
                          <span className="text-xs font-semibold text-purple-600">{tempCustomization.questionTypes.essay}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={tempCustomization.questionTypes.essay}
                          onChange={(e) => handleQuestionTypeChange('essay', parseInt(e.target.value))}
                          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="mt-2">
                          <input
                            type="number"
                            min="0"
                            value={essayCount}
                            onChange={(e) => handleQuestionCountChange('essay', parseInt(e.target.value) || 0)}
                            className="w-full px-2 py-1 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                            placeholder="Count"
                          />
                        </div>
                      </div>
                      <div className="text-center pt-6">
                        <div className="text-lg font-bold text-purple-600">{essayCount}</div>
                        <div className="text-xs text-purple-700">questions</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4">
              <h4 className="text-sm font-semibold text-slate-800 mb-3">Exam Preview</h4>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">{mcqCount}</div>
                  <div className="text-xs text-blue-700">MCQ Questions</div>
                </div>
                <div className="bg-emerald-50 p-3 rounded-lg">
                  <div className="text-lg font-bold text-emerald-600">{shortCount}</div>
                  <div className="text-xs text-emerald-700">Short Answers</div>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="text-lg font-bold text-purple-600">{essayCount}</div>
                  <div className="text-xs text-purple-700">Essays</div>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2 text-center">
                Based on your current settings • Total: {tempCustomization.questionCount} questions
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
