import React, { useState, useMemo, useEffect } from 'react';
import { Login } from './components/Login';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentView } from './components/StudentView';
import { NotificationManager } from './components/NotificationManager';
import { runOpenAI } from './services/openaiService';
import { login } from './services/authService';
import { AGENTS, CREW_TASKS, USERS, getStudentReportTask, getStudentDataAsCsv } from './constants';
import { AgentName, AgentStatus, Notification, User, StudentReport, QuizEvent, FocusEvent, GraphState } from './types';
import { runRakeezaGraph } from './services/graphService';

// --- Icon components for notifications ---
const CorrectIcon: React.FC<{ className?: string }> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const IncorrectIcon: React.FC<{ className?: string }> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const FocusIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
);


function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  
  // User data is now in state to allow updates (like quiz results)
  const [usersData, setUsersData] = useState<User[]>(USERS);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Notifications state
  const [notifications, setNotifications] = useState<Notification[]>([]); // For live toasts
  const [notificationHistory, setNotificationHistory] = useState<Notification[]>([]); // For teacher's review panel
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Agent state
  const initialStatuses = Object.values(AgentName).reduce((acc, name) => ({ ...acc, [name]: AgentStatus.Idle }), {} as Record<AgentName, AgentStatus>);
  const initialOutputs = Object.values(AgentName).reduce((acc, name) => ({ ...acc, [name]: '' }), {} as Record<AgentName, string>);
  const [agentStatuses, setAgentStatuses] = useState<Record<AgentName, AgentStatus>>(initialStatuses);
  const [agentOutputs, setAgentOutputs] = useState<Record<AgentName, string>>(initialOutputs);
  
  // Student report state (now managed centrally in App)
  const [studentReports, setStudentReports] = useState<Record<number, StudentReport | null>>({});
  const [isStudentReportLoading, setIsStudentReportLoading] = useState<boolean>(false);
  const [studentReportError, setStudentReportError] = useState<string | null>(null);

  // State to hold student events to notify the teacher upon login
  const [unseenQuizEvents, setUnseenQuizEvents] = useState<QuizEvent[]>([]);
  const [unseenFocusEvents, setUnseenFocusEvents] = useState<FocusEvent[]>([]);


  const studentUsers = useMemo(() => usersData.filter(u => u.role === 'student'), [usersData]);

  const resetState = () => {
    // We don't reset usersData here, so quiz results can persist
    setAgentStatuses(initialStatuses);
    setAgentOutputs(initialOutputs);
    setStudentReports({});
    setError(null);
    setStudentReportError(null);
    setNotifications([]); // Clear live toasts
    setNotificationHistory([]); // Clear history for the new session
  };

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const newNotification = { ...notification, id: Date.now() };
    setNotificationHistory(prev => [newNotification, ...prev]); // Always add to history
    if (!notificationsEnabled) return;
    setNotifications(prev => [newNotification, ...prev]); // Add to live toast display
  };
  
  const clearAllNotifications = () => {
    setNotificationHistory([]);
  };

  const dismissNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };
  
  // Effect to show notifications to the teacher when they log in
  useEffect(() => {
    if (currentUser?.role === 'teacher') {
        if (unseenQuizEvents.length > 0) {
            unseenQuizEvents.forEach(event => {
                addNotification({
                    title: `إجابة جديدة من ${event.studentName}`,
                    message: event.isCorrect ? 'أجاب الطالب بشكل صحيح.' : 'أجاب الطالب بشكل خاطئ.',
                    icon: event.isCorrect ? CorrectIcon : IncorrectIcon,
                    type: event.isCorrect ? 'success' : 'error',
                });
            });
            setUnseenQuizEvents([]);
        }
        if (unseenFocusEvents.length > 0) {
            unseenFocusEvents.forEach(event => {
                addNotification({
                    title: `تحليل تركيز من ${event.studentName}`,
                    message: `${event.analysis} (التركيز: ${Math.round(event.focus_score * 100)}%)`,
                    icon: FocusIcon,
                    type: 'info',
                });
            });
            setUnseenFocusEvents([]);
        }
    }
  }, [currentUser]);


  const handleLogin = (username: string, password: string): boolean => {
    setAuthError(null);
    // Pass the current user data to the login function
    const user = login(username, password, usersData);
    if (user) {
       // Find the full user object from state to ensure we have the latest data
      const userFromState = usersData.find(u => u.id === user.id);
      setCurrentUser(userFromState || user);
      // Do NOT reset state on login, so analysis data persists between teacher and student sessions.
      return true;
    } else {
      setAuthError("اسم المستخدم أو كلمة المرور غير صحيحة.");
      return false;
    }
  };
  
  const handleQuizSubmit = (studentId: number, isCorrect: boolean) => {
    let studentName: string | undefined;
    setUsersData(prevUsers => 
      prevUsers.map(user => {
        if (user.id === studentId) {
          studentName = user.name;
          return { ...user, math_quiz_result: isCorrect ? 'correct' : 'incorrect' };
        }
        return user;
      })
    );
    
    // Queue up a notification event for the teacher
    if (studentName) {
        setUnseenQuizEvents(prev => [...prev, { studentName: studentName!, isCorrect, id: Date.now() }]);
    }
  };

  const handleFocusAnalysis = (studentName: string, result: { analysis: string; focus_score: number }) => {
    // Update the user's focus score in the main state
    setUsersData(prevUsers =>
        prevUsers.map(user => {
            if (user.name === studentName) {
                // This creates a direct link from the camera analysis to the "database" (the state)
                return { ...user, focus_score: result.focus_score };
            }
            return user;
        })
    );
    // Queue up a notification event for the teacher
    setUnseenFocusEvents(prev => [...prev, { studentName, ...result, id: Date.now() }]);
  };


  const handleLogout = () => {
    setCurrentUser(null);
    setAuthError(null);
  };

  const handleStartAnalysis = async () => {
    if (isLoading) return;

    setIsLoading(true);
    resetState();

    const studentDataCsv = getStudentDataAsCsv(usersData);
    const initialState: GraphState = { studentDataCsv };

    try {
      const finalState = await runRakeezaGraph(
        initialState,
        // onNodeStart
        (agentName) => {
          setAgentStatuses(prev => ({ ...prev, [agentName]: AgentStatus.Processing }));
        },
        // onNodeSuccess
        (agentName, output) => {
          setAgentOutputs(prev => ({ ...prev, [agentName]: output }));
          setAgentStatuses(prev => ({ ...prev, [agentName]: AgentStatus.Completed }));
          
          const task = CREW_TASKS.find(t => t.agent === agentName);
          if (task) {
            addNotification({
                title: task.notification.title,
                message: output.substring(0, 150) + (output.length > 150 ? '...' : ''),
                icon: AGENTS[agentName].icon,
                type: 'info',
            });
          }
        },
        // onNodeError
        (agentName, errorMessage) => {
          setAgentStatuses(prev => ({ ...prev, [agentName]: AgentStatus.Error }));
          setAgentOutputs(prev => ({ ...prev, [agentName]: errorMessage }));
        }
      );
      
      if (finalState.error) {
          throw new Error(finalState.error);
      }
      
    } catch (e) {
      console.error("Analysis graph failed:", e);
      setError(e instanceof Error ? e.message : "An unexpected error stopped the analysis.");
    } finally {
      setIsLoading(false);
    }
  };

  const generateStudentReport = async (student: User) => {
     if (!student || student.role !== 'student') return;
     
     setIsStudentReportLoading(true);
     setStudentReportError(null);

     try {
        const { prompt } = getStudentReportTask(student, agentOutputs);
        const rawOutput = await runOpenAI(prompt, { responseMimeType: "application/json" });
        const reportData: StudentReport = JSON.parse(rawOutput);

        setStudentReports(prev => ({...prev, [student.id]: reportData}));

     } catch (e) {
        console.error("Failed to generate student report:", e);
        const errorMsg = e instanceof Error ? e.message : "فشل في تحليل مخرجات الوكيل. قد تكون بصيغة غير متوقعة.";
        setStudentReportError(errorMsg);
        setStudentReports(prev => ({...prev, [student.id]: null}));
     } finally {
        setIsStudentReportLoading(false);
     }
  };

  const renderContent = () => {
    if (!currentUser) {
      return <Login onLogin={handleLogin} error={authError} />;
    }

    if (currentUser.role === 'teacher') {
      return (
        <TeacherDashboard
          students={studentUsers}
          onLogout={handleLogout}
          isLoading={isLoading}
          error={error}
          agentStatuses={agentStatuses}
          agentOutputs={agentOutputs}
          notificationsEnabled={notificationsEnabled}
          setNotificationsEnabled={setNotificationsEnabled}
          onStartAnalysis={handleStartAnalysis}
          notificationHistory={notificationHistory}
          onClearAllNotifications={clearAllNotifications}
        />
      );
    }

    if (currentUser.role === 'student') {
      // Ensure we pass the most up-to-date student object from the state
      const currentStudentData = usersData.find(u => u.id === currentUser.id) || currentUser;
      return (
        <StudentView 
          student={currentStudentData}
          onLogout={handleLogout}
          onQuizSubmit={handleQuizSubmit}
          onFocusAnalysis={handleFocusAnalysis}
          report={studentReports[currentUser.id] ?? null}
          isLoading={isStudentReportLoading}
          error={studentReportError}
          isAnalysisComplete={agentStatuses.ReportGenerator === AgentStatus.Completed}
          generateReport={() => generateStudentReport(currentUser)}
        />
      );
    }

    return null;
  };

  return (
    <div className="app-container min-h-screen text-slate-700 font-sans">
      <NotificationManager
        notifications={notifications}
        onDismiss={dismissNotification}
      />
      <div className="app-content p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <header className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-600">
              Rakeezah
            </h1>
          </header>

          <main>
            {renderContent()}
          </main>

        </div>
      </div>
    </div>
  );
}

export default App;