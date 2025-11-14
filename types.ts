import { GenerateContentConfig } from "@google/genai";

export enum AgentName {
  EngagementAnalyst = 'EngagementAnalyst',
  AcademicAnalyst = 'AcademicAnalyst',
  CollaborationAdvisor = 'CollaborationAdvisor',
  ReportGenerator = 'ReportGenerator',
  StudentReportAgent = 'StudentReportAgent', // New agent
}

export enum AgentStatus {
  Idle = 'idle',
  Processing = 'processing',
  Completed = 'completed',
  Error = 'error',
}

export interface Agent {
  name: string;
  role: string;
  goal: string;
  backstory: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface Task {
  name: string;
  description: string;
  agent: AgentName;
  getPrompt: (context: Record<string, string>) => string;
  notification: {
    title: string;
    message: string;
  };
  geminiConfig?: GenerateContentConfig;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  icon: React.ComponentType<{ className?: string }>;
  type?: 'success' | 'error' | 'info'; // New: for styling
}

// Combined User type for authentication and student data
export interface User {
  id: number;
  username: string;
  password?: string; // Optional for security on client-side
  role: 'teacher' | 'student';
  // Student-specific fields
  name?: string;
  focus_score?: number;
  distraction_events?: number;
  // NEW: Math-topic specific grades using a flexible object
  math_topics?: Record<string, number>;
  exam_feedback?: string;
  collaboration_score?: number;
  // New field for the interactive quiz
  math_quiz_result?: 'correct' | 'incorrect' | 'unanswered';
}


// New type for the structured student report
export interface StudentReport {
  greeting: string;
  focus_summary: {
    percentage: number;
    message: string;
  };
  academic_summary: {
    strongest_topic: string;
    weakest_topic: string;
    feedback: string;
  };
  recommendations: string[];
}

// New type for the structured final report dashboard
export interface FinalReportJson {
  summary: {
    class_focus_average: string;
    hardest_topic: string; // Changed from hardest_subject
    student_to_help: string;
    key_recommendation: string;
  };
  students: {
    name: string;
    focus_level: 'High' | 'Medium' | 'Low';
    focus_score_percentage: number;
    weakest_topic: string; // Changed from weakest_subject
    strongest_topic: string; // Changed from strongest_subject
    recommendation: string;
    math_topics: Record<string, number>;
  }[];
  general_recommendations: string[];
}


export interface QuizQuestion {
    question: string;
    answer: number;
}

export interface QuizEvent {
  studentName: string;
  isCorrect: boolean;
  id: number;
}

export interface FocusEvent {
  studentName: string;
  analysis: string;
  focus_score: number;
  id: number;
}

// New: State for the LangGraph-inspired workflow
export interface GraphState {
    studentDataCsv: string;
    engagementAnalysis?: string;
    academicAnalysis?: string;
    recommendations?: string;
    finalReport?: string;
    error?: string;
}