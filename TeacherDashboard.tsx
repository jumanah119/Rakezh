import React, { useState, useRef, useEffect } from 'react';
import { AGENTS } from '../constants';
import { AgentName, AgentStatus, User, Notification } from '../types';
import { AgentCard } from './AgentCard';
import { SummaryDashboard } from './SummaryDashboard';

interface TeacherDashboardProps {
    students: User[];
    isLoading: boolean;
    error: string | null;
    agentStatuses: Record<AgentName, AgentStatus>;
    agentOutputs: Record<AgentName, string>;
    notificationsEnabled: boolean;
    setNotificationsEnabled: (enabled: boolean) => void;
    onStartAnalysis: () => void;
    onLogout: () => void;
    notificationHistory: Notification[];
    onClearAllNotifications: () => void;
}

const QuizStatusIcon: React.FC<{ status: User['math_quiz_result'] }> = ({ status }) => {
    if (status === 'correct') {
        return <span className="text-emerald-500 font-bold text-lg" title="أجاب بشكل صحيح">✔</span>;
    }
    if (status === 'incorrect') {
        return <span className="text-rose-500 font-bold text-lg" title="أجاب بشكل خاطئ">✖</span>;
    }
    return null; // Render nothing if unanswered
};

const BellIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
    </svg>
);


export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
    students,
    isLoading,
    error,
    agentStatuses,
    agentOutputs,
    notificationsEnabled,
    setNotificationsEnabled,
    onStartAnalysis,
    onLogout,
    notificationHistory,
    onClearAllNotifications
}) => {
    const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
    const notificationPanelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notificationPanelRef.current && !notificationPanelRef.current.contains(event.target as Node)) {
                setIsNotificationPanelOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [notificationPanelRef]);

    const getIconColor = (type?: 'success' | 'error' | 'info') => {
        switch (type) {
            case 'success': return 'text-emerald-600';
            case 'error': return 'text-rose-600';
            default: return 'text-indigo-600';
        }
    };

    return (
        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6">
                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-md w-full border border-slate-200">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-slate-900">لوحة تحكم المعلم</h2>
                        <div className="flex items-center gap-4">
                             <div className="flex flex-col items-center" title={notificationsEnabled ? "التنبيهات الفورية مفعلة" : "التنبيهات الفورية معطلة"}>
                                <span className={`text-xs font-medium transition-colors mb-1 ${notificationsEnabled ? 'text-indigo-600' : 'text-slate-500'}`}>
                                    التنبيهات {notificationsEnabled ? 'ON' : 'OFF'}
                                </span>
                                <label htmlFor="notifications-toggle" className="sr-only">
                                    التنبيهات الفورية
                                </label>
                                <button
                                    id="notifications-toggle"
                                    onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                                    className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500 ${notificationsEnabled ? 'bg-indigo-600' : 'bg-slate-400'}`}
                                    aria-checked={notificationsEnabled}
                                    role="switch"
                                >
                                    <span
                                        className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ${notificationsEnabled ? 'translate-x-6' : 'translate-x-1'}`}
                                    />
                                </button>
                            </div>
                            <div className="relative">
                                <button
                                    onClick={() => setIsNotificationPanelOpen(prev => !prev)}
                                    className="relative text-slate-500 hover:text-indigo-600 transition-colors duration-300"
                                    aria-label="عرض الإشعارات"
                                >
                                    <BellIcon className="w-6 h-6" />
                                    {notificationHistory.length > 0 && (
                                        <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white ring-2 ring-white">
                                            {notificationHistory.length}
                                        </span>
                                    )}
                                </button>
                                {isNotificationPanelOpen && (
                                    <div ref={notificationPanelRef} className="absolute top-full right-0 mt-2 w-80 bg-white/90 backdrop-blur-sm border border-slate-200 rounded-lg shadow-xl z-20 text-right">
                                        <div className="p-3 border-b border-slate-200">
                                            <h4 className="font-bold text-slate-900">الإشعارات</h4>
                                        </div>
                                        <div className="max-h-80 overflow-y-auto">
                                            {notificationHistory.length > 0 ? (
                                                notificationHistory.map((notif) => (
                                                    <div key={notif.id} className="flex items-start gap-3 p-3 border-b border-slate-100 hover:bg-slate-50/50">
                                                        <div className={`mt-1 flex-shrink-0 p-1.5 rounded-full ${getIconColor(notif.type).replace('text-','bg-').replace('-600', '-100')}`}>
                                                            <notif.icon className={`h-5 w-5 ${getIconColor(notif.type)}`} />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-800">{notif.title}</p>
                                                            <p className="text-xs text-slate-600">{notif.message}</p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-center text-slate-500 py-10">لا توجد إشعارات جديدة</p>
                                            )}
                                        </div>
                                        {notificationHistory.length > 0 && (
                                            <div className="p-2 bg-slate-50/50">
                                                <button 
                                                    onClick={() => { onClearAllNotifications(); setIsNotificationPanelOpen(false); }} 
                                                    className="w-full text-center text-sm text-indigo-600 hover:text-indigo-700 py-1.5 rounded transition-colors"
                                                >
                                                    مسح الكل
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <button 
                                onClick={onLogout}
                                className="text-sm bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-700 font-medium py-1 px-3 rounded-lg transition-colors duration-300 border border-slate-200"
                            >
                                تسجيل الخروج
                            </button>
                        </div>
                    </div>
                    <p className="text-slate-600 mb-4">
                        بيانات الطلاب جاهزة للتحليل.
                    </p>
                    <div className="w-full bg-slate-50/50 border border-slate-200 rounded-lg p-4 text-slate-800 text-sm overflow-x-auto font-sans">
                        <h3 className="font-bold text-indigo-700 mb-2">الطلاب المسجلون:</h3>
                        <ul className="divide-y divide-slate-200">
                            {students.map(student => (
                                <li key={student.id} className="py-2 flex justify-between items-center">
                                    <div className="flex items-center">
                                        <span className="mr-2">{student.name}</span>
                                        <QuizStatusIcon status={student.math_quiz_result} />
                                    </div>
                                    <span className="text-xs text-slate-500">ID: {student.id}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <button
                        onClick={onStartAnalysis}
                        disabled={isLoading}
                        className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 flex items-center justify-center shadow-lg shadow-indigo-600/30 hover:shadow-xl hover:shadow-indigo-500/40 disabled:shadow-none"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                جاري التحليل...
                            </>
                        ) : (
                            "بدء التحليل"
                        )}
                    </button>
                </div>
                {error && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-lg">
                        <p className="font-bold">حدث خطأ</p>
                        <p className="text-sm">{error}</p>
                    </div>
                )}
            </div>

            <div className="lg:col-span-2 space-y-6">
                {(Object.keys(AGENTS) as AgentName[]).map(agentName => {
                    const agent = AGENTS[agentName];
                    if (agentName === AgentName.StudentReportAgent) return null;

                    const isFinalAgent = agentName === AgentName.ReportGenerator;
                    const isFinalAgentComplete = isFinalAgent && agentStatuses[agentName] === AgentStatus.Completed;

                    if (isFinalAgentComplete) {
                        return <SummaryDashboard key="summary-dashboard" reportJson={agentOutputs[agentName]} />;
                    }

                    return (
                        <AgentCard
                            key={agentName}
                            icon={agent.icon}
                            name={agent.name}
                            role={agent.role}
                            goal={agent.goal}
                            status={agentStatuses[agentName]}
                            output={agentOutputs[agentName]}
                        />
                    );
                })}
            </div>
        </main>
    );
};