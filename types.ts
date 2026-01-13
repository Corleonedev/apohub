
export enum QuestionType {
  MCQ = 'MCQ',
  SHORT = 'SHORT',
  ESSAY = 'ESSAY'
}

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
}

export interface Exam {
  id: string;
  title: string;
  date: string;
  questions: Question[];
}

export interface FileData {
  name: string;
  type: string;
  data: string; // Base64
}
