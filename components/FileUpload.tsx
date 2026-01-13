
import React, { useState, useRef } from 'react';
import { FileData } from '../types';

interface FileUploadProps {
  onFilesSelected: (files: FileData[]) => void;
  onFileRemoved: (index: number) => void;
  isGenerating: boolean;
  currentFiles: FileData[];
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, onFileRemoved, isGenerating, currentFiles }) => {
  const [dragActive, setDragActive] = useState(false);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || isProcessingFiles) return;

    setIsProcessingFiles(true);
    const newFiles = Array.from(files);

    const processedFiles: FileData[] = await Promise.all(
      newFiles.map(file => {
        return new Promise<FileData>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            resolve({
              name: file.name,
              type: file.type,
              data: e.target?.result as string
            });
          };
          reader.readAsDataURL(file);
        });
      })
    );

    onFilesSelected(processedFiles);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    setIsProcessingFiles(false);
  };

  const onDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  const removeFile = (index: number) => {
    onFileRemoved(index);
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6 bg-white rounded-3xl shadow-xl border border-slate-100">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Create New Exam</h2>
        <p className="text-slate-500">Upload your notes, textbooks, or images of handwritten work to generate a custom quiz.</p>
      </div>

      <div
        onDragEnter={onDrag}
        onDragLeave={onDrag}
        onDragOver={onDrag}
        onDrop={onDrop}
        className={`relative border-2 border-dashed rounded-2xl p-12 transition-all ${
          isProcessingFiles
          ? "cursor-not-allowed opacity-50"
          : dragActive
          ? "cursor-pointer border-emerald-500 bg-emerald-50/50"
          : "cursor-pointer border-slate-200 hover:border-emerald-300 hover:bg-slate-50"
        }`}
        onClick={isProcessingFiles ? undefined : onButtonClick}
      >
        <input 
          ref={inputRef}
          type="file" 
          multiple 
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        
        <div className="flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4 text-emerald-600">
            {isProcessingFiles ? (
              <svg className="animate-spin w-8 h-8" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            )}
          </div>
          <p className="text-lg font-semibold text-slate-700">
            {isProcessingFiles ? "Processing files..." : "Drag & drop files here"}
          </p>
          <p className="text-sm text-slate-500 mt-1">Supports PDFs</p>
          <button
            className="mt-6 px-6 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isProcessingFiles}
          >
            Browse Files
          </button>
        </div>
      </div>

      {currentFiles.length > 0 && (
        <div className="mt-8 space-y-3">
          <h3 className="text-sm font-semibold text-slate-700 px-1">Selected Files ({currentFiles.length})</h3>
          {currentFiles.map((file, idx) => {
            const needsUpload = !file.data;
            return (
              <div key={`${file.name}-${idx}`} className={`flex items-center justify-between p-3 rounded-xl border animate-in fade-in slide-in-from-bottom-2 ${
                needsUpload
                  ? "bg-amber-50 border-amber-200"
                  : "bg-slate-50 border-slate-100"
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-white border rounded-lg flex items-center justify-center ${
                    needsUpload ? "border-amber-300" : "border-slate-200"
                  }`}>
                    {needsUpload ? (
                      <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{file.name}</p>
                    <p className={`text-xs ${
                      needsUpload ? "text-amber-600" : "text-slate-500"
                    }`}>
                      {needsUpload ? "Needs re-upload" : (file.type || 'File')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                  className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors rounded-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            );
          })}
          {currentFiles.some(file => !file.data) && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-2">
                <svg className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-amber-800">Files need to be re-uploaded</p>
                  <p className="text-xs text-amber-700 mt-1">
                    Due to browser storage limits, file contents aren't saved permanently. Please re-upload the files to generate your exam.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
