import React, { useMemo } from 'react';
import type { FinalReportJson } from '../types';
import { AGENTS } from '../constants';
import { AgentName } from '../types';

const ChartBarIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
    </svg>
);
const BookOpenIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
);
const UsersIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m-7.5-2.962A3.75 3.75 0 0 1 9 15.75l-2.963 2.963a3.75 3.75 0 0 1-5.304 0 3.75 3.75 0 0 1 0-5.304l2.963-2.963a3.75 3.75 0 0 1 5.304 0l2.963 2.963a3.75 3.75 0 0 1 0 5.304Zm-7.5-2.962 7.5 7.5" />
    </svg>
);

const KpiCard: React.FC<{ title: string; value: string; icon: React.ReactElement; iconBg: string; }> = ({ title, value, icon, iconBg }) => (
    <div className="bg-slate-50/80 p-4 rounded-xl flex items-center gap-4 border border-slate-200">
        <div className={`${iconBg} p-3 rounded-full`}>{icon}</div>
        <div>
            <p className="text-sm text-slate-600">{title}</p>
            <p className="text-lg font-bold text-slate-900">{value}</p>
        </div>
    </div>
);

const getBarColor = (level: 'High' | 'Medium' | 'Low') => {
    switch (level) {
        case 'High': return 'bg-emerald-500 text-white';
        case 'Medium': return 'bg-amber-500 text-amber-900';
        case 'Low': return 'bg-rose-500 text-white';
        default: return 'bg-slate-500 text-slate-900';
    }
};

const getTopicBarColor = (score: number) => {
    if (score >= 90) return 'bg-emerald-500';
    if (score >= 75) return 'bg-indigo-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
};


export const SummaryDashboard: React.FC<{ reportJson: string }> = ({ reportJson }) => {
    const finalAgent = AGENTS[AgentName.ReportGenerator];

    let report: FinalReportJson | null = null;
    let parseError: string | null = null;

    try {
        // Clean the input string: remove markdown code fences if they exist
        const cleanedJson = reportJson.replace(/```json\n|```/g, '').trim();
        report = JSON.parse(cleanedJson);
    } catch (e) {
        console.error("Failed to parse final report JSON:", e);
        parseError = e instanceof Error ? e.message : "Invalid JSON format received.";
    }
    
    // Process data for the new average performance chart
    const topicPerformanceData = useMemo(() => {
        if (!report?.students?.length) {
            return [];
        }

        const topicsMap = new Map<string, { totalScore: number; count: number }>();

        // Aggregate scores for each topic across all students
        for (const student of report.students) {
            if (student.math_topics) {
                for (const [topic, score] of Object.entries(student.math_topics)) {
                    if (!topicsMap.has(topic)) {
                        topicsMap.set(topic, { totalScore: 0, count: 0 });
                    }
                    const current = topicsMap.get(topic)!;
                    current.totalScore += score;
                    current.count += 1;
                }
            }
        }

        // Calculate averages for each topic
        return Array.from(topicsMap.entries()).map(([topic, data]) => ({
            topic,
            averageScore: data.count > 0 ? Math.round(data.totalScore / data.count) : 0,
        }));
    }, [report]);


    if (parseError || !report) {
        return (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-2xl">
                <h3 className="font-bold text-lg mb-2">خطأ في عرض لوحة المعلومات</h3>
                <p className="text-sm mb-4">فشل في تحليل مخرجات وكيل التقرير. قد تكون بصيغة غير متوقعة.</p>
                <p className="text-xs font-mono bg-rose-100 p-2 rounded"><strong>Error:</strong> {parseError}</p>
                 <p className="text-xs font-mono bg-rose-100 p-2 rounded mt-2"><strong>Received:</strong> {reportJson}</p>
            </div>
        );
    }
    
    // Sort students by focus score for better visualization
    const sortedStudents = [...report.students].sort((a, b) => b.focus_score_percentage - a.focus_score_percentage);

    return (
        <div className="p-6 rounded-2xl shadow-md border border-indigo-200 bg-white/90 backdrop-blur-sm space-y-6">
            <div className="flex items-center gap-4">
                 <div className="bg-indigo-100 p-3 rounded-full mr-4 shrink-0 border border-indigo-200/50 shadow-sm">
                    <finalAgent.icon className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-900">{finalAgent.name}</h3>
                    <p className="text-sm text-slate-600">ملخص التحليل الشامل للفصل.</p>
                </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <KpiCard title="متوسط تركيز الفصل" value={report.summary.class_focus_average} icon={<ChartBarIcon className="w-6 h-6 text-indigo-600" />} iconBg="bg-indigo-100" />
                <KpiCard title="الموضوع الأكثر صعوبة" value={report.summary.hardest_topic} icon={<BookOpenIcon className="w-6 h-6 text-amber-600" />} iconBg="bg-amber-100" />
                <KpiCard title="أفضل طالب للمساعدة" value={report.summary.student_to_help} icon={<UsersIcon className="w-6 h-6 text-emerald-600" />} iconBg="bg-emerald-100" />
            </div>

            {/* Student Focus Chart */}
            <div>
                <h4 className="text-lg font-bold text-indigo-700 mb-4">ملخص تركيز الطلاب</h4>
                <div className="space-y-3 font-sans text-sm p-4 bg-slate-50/80 border border-slate-200 rounded-lg">
                    {sortedStudents.map(student => (
                        <div key={student.name} className="relative group flex items-center gap-4 p-1">
                            <span className="w-24 text-slate-800 font-medium truncate text-right">{student.name}</span>
                            <div className="flex-1 bg-slate-200 rounded-full h-6 overflow-hidden">
                                <div
                                    className={`h-full rounded-full flex items-center justify-end pr-3 transition-all duration-500 ease-out ${getBarColor(student.focus_level)}`}
                                    style={{ width: `${student.focus_score_percentage}%` }}
                                >
                                   <span className="font-bold">{student.focus_score_percentage}%</span>
                                </div>
                            </div>
                            {/* Tooltip */}
                            <div className="absolute left-28 bottom-full mb-2 w-max px-3 py-1.5 bg-slate-800 border border-slate-600 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                                <strong>الأقوى:</strong> {student.strongest_topic} | <strong>الأضعف:</strong> {student.weakest_topic}
                                <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-800"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* NEW: Class Performance by Topic Chart */}
            <div>
                <h4 className="text-lg font-bold text-indigo-700 mb-4">متوسط أداء الفصل حسب الموضوع</h4>
                <div className="p-4 bg-slate-50/80 border border-slate-200 rounded-lg">
                    <div className="relative flex justify-around items-end h-64 border-l-2 border-b-2 border-slate-300 pl-4 pb-2">
                        {/* Y-Axis Labels */}
                        {['0', '25', '50', '75', '100'].map(label => (
                            <div key={label} className="absolute left-0 -translate-x-full -translate-y-1/2 pr-2 text-xs text-slate-500" style={{ bottom: `${label}%` }}>{label}</div>
                        ))}
                        
                        {/* Bars */}
                        {topicPerformanceData.map(({ topic, averageScore }) => (
                            <div key={topic} className="h-full flex flex-col justify-end items-center gap-2 flex-1 group relative">
                                <div
                                    className={`w-1/2 max-w-8 rounded-t-sm transition-all duration-300 hover:opacity-100 opacity-90 ${getTopicBarColor(averageScore)}`}
                                    style={{ height: `${averageScore}%` }}
                                />
                                {/* Tooltip */}
                                <div className="absolute bottom-full mb-2 w-max px-3 py-1.5 bg-slate-800 border border-slate-600 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                                    <strong>المتوسط:</strong> {averageScore}%
                                    <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-800"></div>
                                </div>
                                <span className="text-xs text-slate-600 mt-2 truncate">{topic}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

        </div>
    );
};