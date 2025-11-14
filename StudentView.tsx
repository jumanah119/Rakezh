import React, { useEffect, useState, useMemo, useRef } from 'react';
import type { User, StudentReport } from '../types';
import { MATH_QUIZ_QUESTIONS } from '../constants';
import { runGeminiMultimodal } from '../services/geminiService';

interface StudentViewProps {
    student: User;
    report: StudentReport | null;
    isLoading: boolean;
    error: string | null;
    isAnalysisComplete: boolean;
    generateReport: () => void;
    onLogout: () => void;
    onQuizSubmit: (studentId: number, isCorrect: boolean) => void;
    onFocusAnalysis: (studentName: string, result: { analysis: string; focus_score: number }) => void;
}

// --- Sub-components for Student View ---
const InfoCard: React.FC<{ title: string; icon: React.ReactElement; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-md border border-slate-200 h-full flex flex-col">
        <div className="flex items-center mb-4">
            <div className="bg-indigo-100 p-3 rounded-full mr-4 shrink-0 border border-indigo-200/50 shadow-sm">
                {icon}
            </div>
            <h3 className="text-xl font-bold text-slate-900">{title}</h3>
        </div>
        <div className="text-slate-700 flex-grow">
            {children}
        </div>
    </div>
);

const FocusMeter: React.FC<{ score: number; message: string }> = ({ score, message }) => {
    const color = score > 85 ? 'text-emerald-500' : score > 60 ? 'text-amber-500' : 'text-rose-500';

    return (
        <div className="text-center">
            <p className={`text-5xl font-bold ${color}`}>{score}%</p>
            <p className="text-slate-600 mt-2">{message}</p>
        </div>
    );
};

const SubjectStat: React.FC<{ label: string; subject: string; color: string; bgColor: string; }> = ({ label, subject, color, bgColor }) => (
    <div className={`${bgColor} p-4 rounded-lg text-center`}>
        <p className="text-sm text-slate-600">{label}</p>
        <p className={`text-lg font-bold ${color}`}>{subject || '...'}</p>
    </div>
);


const MathQuiz: React.FC<{ student: User, onQuizSubmit: (studentId: number, isCorrect: boolean) => void, onLogout: () => void }> = ({ student, onQuizSubmit, onLogout }) => {
    const [answer, setAnswer] = useState('');
    const [feedback, setFeedback] = useState<{message: string, type: 'correct' | 'incorrect'} | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Memoize the question so it doesn't change on re-renders
    const quizQuestion = useMemo(() => {
        // Simple hash to pick a question based on student ID to keep it consistent for the session
        const questionIndex = student.id % MATH_QUIZ_QUESTIONS.length;
        return MATH_QUIZ_QUESTIONS[questionIndex];
    }, [student.id]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!answer) return;
        setIsSubmitting(true);

        const isCorrect = parseInt(answer, 10) === quizQuestion.answer;
        
        setFeedback({
            message: isCorrect ? 'إجابة صحيحة! أحسنت.' : `إجابة غير صحيحة. الإجابة الصحيحة هي ${quizQuestion.answer}.`,
            type: isCorrect ? 'correct' : 'incorrect'
        });

        // Delay updating the parent state to show feedback for a moment
        setTimeout(() => {
            onQuizSubmit(student.id, isCorrect);
        }, 1500);
    };

    if (feedback) {
        return (
             <div className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-2xl shadow-md border border-slate-200">
                <p className={`text-2xl font-bold ${feedback.type === 'correct' ? 'text-emerald-600' : 'text-rose-600'}`}>{feedback.message}</p>
                <p className="text-slate-600 mt-2">سيتم الآن عرض تقريرك...</p>
            </div>
        )
    }

    return (
        <div className="max-w-2xl mx-auto">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">مرحباً يا {student.name}،</h2>
                <button 
                    onClick={onLogout}
                    className="text-sm bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-700 font-medium py-2 px-4 rounded-lg transition-colors duration-300 border border-slate-200"
                >
                    تسجيل الخروج
                </button>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-indigo-200/50 text-center">
                <p className="text-lg text-slate-600 mb-6">للبدء، يرجى الإجابة على سؤال الرياضيات التالي:</p>

                <p className="text-xl font-semibold text-indigo-700 mb-4">{quizQuestion.question}</p>

                <form onSubmit={handleSubmit} className="flex flex-col items-center gap-4">
                    <input
                        type="number"
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        required
                        className="appearance-none text-center w-full max-w-xs px-4 py-3 border border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg"
                        placeholder="اكتب إجابتك هنا"
                    />
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full max-w-xs bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-bold py-3 px-4 rounded-lg transition"
                    >
                        إرسال الإجابة
                    </button>
                </form>
            </div>
        </div>
    );
};

// FIX: Rewrote the FocusAnalyzer component to fix a subtle syntax/scoping issue.
// The original code had errors where variables from useState and function scope were not found
// inside the useEffect hook, and the component type was incorrectly inferred as returning 'void'.
// This rewrite ensures the component has a valid structure, resolving all related errors.
const FocusAnalyzer: React.FC<{ studentName: string; onAnalysis: (studentName: string, result: { analysis: string; focus_score: number }) => void; }> = ({ studentName, onAnalysis }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const intervalRef = useRef<number | null>(null);

    const [isCameraOn, setIsCameraOn] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [lastResult, setLastResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const stopCamera = () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = null;
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsCameraOn(false);
        setIsAnalyzing(false);
    };

    const analyzeFrame = async () => {
        if (!videoRef.current || !canvasRef.current || !videoRef.current.srcObject || isAnalyzing) return;

        setIsAnalyzing(true);
        setLastResult("جاري التحليل...");

        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg');
            const base64Data = dataUrl.split(',')[1];
            
            try {
                const prompt = "حلل مستوى تركيز هذا الطالب. هل يبدو منتبهاً، مشتتاً، أم ينظر بعيداً؟ قدم الإجابة **حصرياً** ككائن JSON بالصيغة التالية: {\"analysis\": \"[وصف موجز باللغة العربية]\", \"focus_score\": [رقم بين 0.0 و 1.0]}.";
                const resultJson = await runGeminiMultimodal(prompt, base64Data, 'image/jpeg', { responseMimeType: "application/json" });
                const result = JSON.parse(resultJson);

                if (result && typeof result.analysis === 'string' && typeof result.focus_score === 'number') {
                    setLastResult(result.analysis);
                    onAnalysis(studentName, result);
                } else {
                    throw new Error("Invalid JSON structure received from AI.");
                }

            } catch (e) {
                const errorMsg = e instanceof Error ? e.message : "خطأ غير معروف في تحليل الصورة أو صيغة الـJSON.";
                setLastResult(`فشل التحليل: ${errorMsg}`);
            }
        }
        setIsAnalyzing(false);
    };

    useEffect(() => {
        const startAnalysis = async () => {
            setError(null);
            setLastResult(null);
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                streamRef.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
                setIsCameraOn(true);
                // Start analysis loop
                intervalRef.current = window.setInterval(analyzeFrame, 10000); // Analyze every 10 seconds
                analyzeFrame(); // Analyze immediately on start
            } catch (err) {
                console.error("Camera access denied:", err);
                setError("تم رفض الوصول إلى الكاميرا. يرجى تفعيلها في إعدادات المتصفح للمتابعة.");
                setIsCameraOn(false);
            }
        };

        startAnalysis();

        // Cleanup on component unmount
        return () => stopCamera();
    }, []); // Empty dependency array ensures it runs only once on mount.


    return (
        <div className="space-y-4">
            <p className="text-sm text-slate-600">
                الكاميرا تعمل الآن لتحليل مستوى تركيزك بشكل مستمر. يتم إرسال النتائج إلى معلمك.
            </p>
            <video ref={videoRef} autoPlay playsInline muted className={`w-full rounded-lg bg-slate-100 aspect-video object-cover ring-1 ring-slate-200 ${isCameraOn ? 'block' : 'hidden'}`} />
            <canvas ref={canvasRef} className="hidden" />
            
            {error && <p className="text-sm text-rose-600 text-center">{error}</p>}

            {isCameraOn && !error && lastResult && (
                <div className="bg-slate-100 p-3 rounded-lg text-center">
                    <p className="text-sm font-bold text-indigo-700">آخر نتيجة تحليل:</p>
                    <p className="text-slate-800">{lastResult}</p>
                </div>
            )}
        </div>
    );
};


export const StudentView: React.FC<StudentViewProps> = ({ student, report, isLoading, error, isAnalysisComplete, generateReport, onLogout, onQuizSubmit, onFocusAnalysis }) => {
    
    useEffect(() => {
        // Automatically generate the report for this student if analysis is complete and report doesn't exist
        if (isAnalysisComplete && !report && !isLoading && !error && student.math_quiz_result !== 'unanswered') {
            generateReport();
        }
    }, [isAnalysisComplete, report, isLoading, error, generateReport, student.math_quiz_result]);
    
    // --- Step 1: Show Quiz if unanswered ---
    if (student.math_quiz_result === 'unanswered') {
        return <MathQuiz student={student} onQuizSubmit={onQuizSubmit} onLogout={onLogout} />;
    }

    // --- Step 2: Show "Waiting for teacher" message ---
    if (!isAnalysisComplete) {
        return (
             <div className="max-w-2xl mx-auto space-y-8">
                 <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-bold text-slate-900">مرحباً يا {student.name}</h2>
                    <button 
                        onClick={onLogout}
                        className="text-sm bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-700 font-medium py-2 px-4 rounded-lg transition-colors duration-300 border border-slate-200"
                    >
                        تسجيل الخروج
                    </button>
                </div>
                 <div className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-2xl shadow-md border border-slate-200">
                    <p className="text-lg text-slate-600">لقد أكملت الاختبار. معلمك لم يبدأ عملية التحليل بعد.</p>
                    <p className="text-slate-500 mt-4">أثناء الانتظار، يمكنك تحليل تركيزك بشكل مباشر.</p>
                </div>
                <InfoCard title="تحليل التركيز المباشر" icon={<svg className="w-6 h-6 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.776 48.776 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" /></svg>}>
                   <FocusAnalyzer studentName={student.name || 'Student'} onAnalysis={onFocusAnalysis} />
                </InfoCard>
             </div>
        )
    }

    // --- Step 3: Show Loading/Error for the report itself ---
    if (isLoading) {
        return (
            <div className="text-center py-20">
                <svg className="animate-spin h-8 w-8 text-indigo-600 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="mt-4 text-lg text-slate-600">جاري إنشاء تقريرك الشخصي...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-lg text-center">
                <p className="font-bold text-lg mb-2">حدث خطأ أثناء إنشاء التقرير</p>
                <p className="text-sm">{error}</p>
                <button 
                    onClick={generateReport}
                    className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                    حاول مرة أخرى
                </button>
            </div>
        );
    }

    // --- Step 4: Display the full report ---
    if (!report) {
         return (
            <div className="text-center py-20 bg-white/80 backdrop-blur-sm rounded-2xl shadow-md border border-slate-200">
                <p className="text-lg text-slate-600">التحليل اكتمل. تقريرك جاهز للعرض.</p>
                 <button 
                    onClick={generateReport}
                    className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                    عرض التقرير
                </button>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-slate-900">{report.greeting}</h2>
                <button 
                    onClick={onLogout}
                    className="text-sm bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-700 font-medium py-2 px-4 rounded-lg transition-colors duration-300 border border-slate-200"
                >
                    تسجيل الخروج
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* Focus Summary */}
                <InfoCard title="ملخص التركيز" icon={<svg className="w-6 h-6 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>}>
                    <FocusMeter score={report.focus_summary.percentage} message={report.focus_summary.message} />
                </InfoCard>

                {/* Academic Summary */}
                <InfoCard title="الملخص الأكاديمي" icon={<svg className="w-6 h-6 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 0 0-.491 6.347A48.627 48.627 0 0 1 12 20.904a48.627 48.627 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.57 50.57 0 0 0-2.658-.813A59.905 59.905 0 0 1 12 3.493a59.902 59.902 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" /></svg>}>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                           <SubjectStat label="أقوى موضوع" subject={report.academic_summary.strongest_topic} color="text-emerald-700" bgColor="bg-emerald-50" />
                           <SubjectStat label="موضوع للتحسين" subject={report.academic_summary.weakest_topic} color="text-amber-700" bgColor="bg-amber-50" />
                        </div>
                        <div>
                             <p className="text-sm text-slate-600 mb-1">ملاحظات المعلم:</p>
                             <p className="p-3 bg-slate-50 rounded-lg text-sm italic">"{report.academic_summary.feedback}"</p>
                        </div>
                    </div>
                </InfoCard>
                
                {/* Live Focus Analysis */}
                <InfoCard title="تحليل التركيز المباشر" icon={<svg className="w-6 h-6 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.776 48.776 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" /></svg>}>
                   <FocusAnalyzer studentName={student.name || 'Student'} onAnalysis={onFocusAnalysis} />
                </InfoCard>

            </div>

             {/* Recommendations */}
             <div className="lg:col-span-3 mt-6">
                 <InfoCard title="توصيات خاصة لك" icon={<svg className="w-6 h-6 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" /></svg>}>
                    {report.recommendations.length > 0 ? (
                        <ul className="list-disc list-inside space-y-2 text-slate-800">
                           {report.recommendations.map((rec, index) => (
                               <li key={index}>{rec}</li>
                           ))}
                        </ul>
                    ) : (
                        <p>لا توجد توصيات حاليًا. استمر في العمل الجيد!</p>
                    )}
                </InfoCard>
             </div>
        </div>
    );
};