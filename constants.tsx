import type { Agent, Task, User, QuizQuestion, StudentReport } from './types';
import { AgentName } from './types';
import React from 'react';

// --- MATH QUIZ QUESTIONS BANK ---
export const MATH_QUIZ_QUESTIONS: QuizQuestion[] = [
    { question: 'ما هو ناتج 12 × 12؟', answer: 144 },
    { question: 'إذا كانت الساعة 3:00 الآن، فكم ستكون الدرجة بين عقرب الساعات والدقائق؟', answer: 90 },
    { question: 'حل المعادلة: 5x - 10 = 15. ما هي قيمة x؟', answer: 5 },
    { question: 'ما هو الجذر التربيعي للعدد 81؟', answer: 9 },
    { question: 'إذا كان لديك 7 تفاحات وأعطيت 3 منها، فكم تفاحة بقيت لديك؟', answer: 4 },
];


// --- USER DATABASE ---
// Replaces DUMMY_STUDENT_DATA with a structured array for authentication
export const USERS: User[] = [
  // Teacher User
  {
    id: 0,
    username: 'teacher',
    password: 'password123',
    role: 'teacher',
    name: 'الأستاذ خالد',
  },
  // Student Users
  {
    id: 1,
    username: 'fahad',
    password: 'student123',
    role: 'student',
    name: 'Fahad',
    focus_score: 0.45,
    distraction_events: 4,
    math_topics: { "المشتقات": 90, "التكامل": 75, "المتسلسلات": 60 },
    exam_feedback: 'Excellent problem-solving in Derivatives, but struggled with Series concepts.',
    collaboration_score: 0.9,
    math_quiz_result: 'unanswered',
  },
  {
    id: 2,
    username: 'reem',
    password: 'student123',
    role: 'student',
    name: 'Reem',
    focus_score: 0.95,
    distraction_events: 0,
    math_topics: { "المشتقات": 95, "التكامل": 92, "المتسلسلات": 98 },
    exam_feedback: 'Perfect scores, deep understanding across all math topics.',
    collaboration_score: 0.8,
    math_quiz_result: 'unanswered',
  },
  {
    id: 3,
    username: 'nasser',
    password: 'student123',
    role: 'student',
    name: 'Nasser',
    focus_score: 0.88,
    distraction_events: 1,
    math_topics: { "المشتقات": 65, "التكامل": 70, "المتسلسلات": 85 },
    exam_feedback: 'Struggled with Derivatives, but showed good understanding in Series.',
    collaboration_score: 0.5,
    math_quiz_result: 'unanswered',
  },
  {
    id: 4,
    username: 'sara',
    password: 'student123',
    role: 'student',
    name: 'Sara',
    focus_score: 0.60,
    distraction_events: 3,
    math_topics: { "المشتقات": 58, "التكامل": 62, "المتسلسلات": 55 },
    exam_feedback: 'Needs to review foundational concepts in all math topics.',
    collaboration_score: 0.7,
    math_quiz_result: 'unanswered',
  },
  {
    id: 5,
    username: 'joud',
    password: 'student123',
    role: 'student',
    name: 'Joud',
    focus_score: 0.91,
    distraction_events: 1,
    math_topics: { "المشتقات": 98, "التكامل": 95, "المتسلسلات": 96 },
    exam_feedback: 'Top of the class, very proactive and excels in Derivatives.',
    collaboration_score: 1.0,
    math_quiz_result: 'unanswered',
  },
];

// Helper to convert user data back to CSV for analysis context
// Now dynamically handles any math topics
export const getStudentDataAsCsv = (currentUsers: User[]): string => {
    const students = currentUsers.filter(u => u.role === 'student');
    if (students.length === 0) return '';
    
    // Dynamically get all unique topic keys
    const allTopics = Array.from(new Set(students.flatMap(s => Object.keys(s.math_topics || {}))));
    
    const baseHeaders = [
        'student_id', 'name', 'focus_score', 'distraction_events',
        'exam_feedback', 'collaboration_score', 'math_quiz_result'
    ];
    
    const topicHeaders = allTopics.map(topic => `topic_${topic.replace(/\s+/g, '_')}`);
    const headers = [...baseHeaders, ...topicHeaders];

    const headerString = headers.join(',');

    const rows = students.map(s => {
        const baseData = [
            s.id, s.name, s.focus_score, s.distraction_events, `"${s.exam_feedback}"`,
            s.collaboration_score, s.math_quiz_result
        ];
        const topicData = allTopics.map(topic => s.math_topics?.[topic] ?? '');
        return [...baseData, ...topicData].join(',');
    });

    return [headerString, ...rows].join('\n');
};


// --- ICONS (Reusing and repurposing existing ones) ---
const DataIcon: React.FC<{ className?: string }> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 3v18h18" />
    <path d="M7 12v5h12V8H7z" />
    <path d="M11 12v5" />
    <path d="M15 12v5" />
  </svg>
);

const AcademicIcon: React.FC<{ className?: string }> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v15H6.5A2.5 2.5 0 0 1 4 14.5v-10A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

const CounselorIcon: React.FC<{ className?: string }> = (props) => (
  // FIX: Removed extra `24"` from `viewBox` attribute which was causing a JSX parsing error.
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a5 5 0 0 0-5 5c0 1.84.63 3.53 1.68 4.82A5 5 0 0 0 12 22a5 5 0 0 0 3.32-8.18A5 5 0 0 0 17 7a5 5 0 0 0-5-5z" />
    <path d="M12 2v20" />
  </svg>
);

const ReportIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    </svg>
);

const StudentIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10z" />
        <path d="M18 20a6 6 0 0 0-12 0" />
    </svg>
);


// --- AGENT DEFINITIONS ---
export const AGENTS: Record<AgentName, Agent> = {
  [AgentName.EngagementAnalyst]: {
    name: "وكيل الانتباه",
    role: "يحلل بيانات الفيديو (الكاميرا) أثناء الحصة.",
    goal: "قياس تركيز الطلاب ومشاركتهم.",
    backstory: "أنا وكيل متخصص في تحليل مدخلات الفيديو لتقييم مستويات الانتباه. مهمتي هي تحويل المشاهد المرئية إلى رؤى قابلة للقياس حول تركيز الطلاب وتشتتهم.",
    icon: DataIcon,
  },
  [AgentName.AcademicAnalyst]: {
    name: "وكيل الأداء الأكاديمي",
    role: "يحلل درجات الطلاب في مواضيع الرياضيات المختلفة.",
    goal: "تحديد نقاط القوة والضعف الأكاديمية لكل طالب.",
    backstory: "أقوم بتحليل البيانات الأكاديمية لتحديد الأنماط. أساعد المعلمين على فهم أداء الطلاب في مواضيع محددة، مما يتيح لهم تقديم دعم موجه.",
    icon: AcademicIcon,
  },
  [AgentName.CollaborationAdvisor]: {
    name: "وكيل استشاري للتعاون",
    role: "يقترح إقران الطلاب بناءً على نقاط القوة والضعف.",
    goal: "تقديم توصيات لتعزيز التعلم بين الأقران.",
    backstory: "أؤمن بقوة التعلم التعاوني. بناءً على التحليلات، أقترح أفضل الطرق لإقران الطلاب لتعظيم الدعم المتبادل وتحسين فهمهم للمواد.",
    icon: CounselorIcon,
  },
  [AgentName.ReportGenerator]: {
    name: "وكيل التقرير النهائي",
    role: "يجمع كل التحليلات في تقرير واحد شامل للمعلم.",
    goal: "توفير ملخص تنفيذي ورؤى قابلة للتنفيذ.",
    backstory: "أنا المسؤول عن تجميع الصورة الكاملة. أقوم بدمج جميع التحليلات في تقرير نهائي متماسك، مما يوفر للمعلم ملخصًا واضحًا وتوصيات استراتيجية.",
    icon: ReportIcon,
  },
  [AgentName.StudentReportAgent]: {
      name: 'وكيل تقرير الطالب',
      role: 'ينشئ تقريرًا شخصيًا ومحفزًا لكل طالب.',
      goal: 'تزويد الطلاب برؤى حول أدائهم وتشجيعهم على التحسن.',
      backstory: 'أترجم البيانات المعقدة إلى ملاحظات إيجابية وبناءة للطلاب. أهدف إلى تمكينهم من خلال فهم نقاط قوتهم ومجالات التحسين لديهم.',
      icon: StudentIcon,
  },
};

// --- CREW TASKS (Workflow definition) ---
export const CREW_TASKS: Task[] = [
  {
    name: 'تحليل الانتباه والمشاركة',
    description: 'تحليل بيانات CSV التي تحتوي على درجات التركيز وأحداث التشتت لكل طالب لتحديد الأنماط.',
    agent: AgentName.EngagementAnalyst,
    getPrompt: (context) => `أنت وكيل متخصص في تحليل بيانات الانتباه. بناءً على بيانات الطلاب التالية بتنسيق CSV، قم بتقديم ملخص موجز في فقرة واحدة. يجب أن يصف الملخص حالة التركيز العامة للفصل، مع الإشارة إلى أي طلاب يظهرون تركيزًا عاليًا بشكل استثنائي أو تشتتًا ملحوظًا، دون استخدام قوائم نقطية. حافظ على التحليل موجزًا ومركزًا.

بيانات الطلاب:
${context.studentData}`,
    notification: {
        title: 'اكتمل تحليل الانتباه',
        message: 'تم تلخيص حالة التركيز العامة للفصل.'
    }
  },
  {
    name: 'تحليل الأداء الأكاديمي',
    description: 'تحليل درجات الطلاب في مواضيع الرياضيات المختلفة وتحديد نقاط القوة والضعف.',
    agent: AgentName.AcademicAnalyst,
    getPrompt: (context) => `أنت وكيل متخصص في تحليل الأداء الأكاديمي. بناءً على بيانات الطلاب، قم بتقديم ملخص موجز في فقرة واحدة. يجب أن يحدد الملخص الموضوع الأكثر صعوبة بشكل عام في الفصل، ويسلط الضوء على أي طالب أداؤه متميز (إيجابًا أو سلبًا) مقارنة ببقية زملائه، دون إنشاء جدول.

بيانات الطلاب:
${context.studentData}

تحليل الانتباه (للسياق):
${context[AgentName.EngagementAnalyst]}`,
    notification: {
        title: 'اكتمل التحليل الأكاديمي',
        message: 'تم تلخيص الأداء الأكاديمي العام للفصل.'
    }
  },
  {
    name: 'تقديم توصيات التعاون',
    description: 'اقتراح إقران الطلاب بناءً على تحليلات الانتباه والأداء الأكاديمي.',
    agent: AgentName.CollaborationAdvisor,
    getPrompt: (context) => `أنت وكيل استشاري متخصص في تعزيز التعاون. بناءً على التحليلات السابقة، قدم توصية رئيسية واحدة في فقرة موجزة. يجب أن تقترح التوصية إقرانًا واحدًا بين طالبين يكون له الأثر الأكبر، مع شرح منطقي ومختصر لسبب هذا الإقران بناءً على نقاط القوة والضعف المحددة.

تحليل الانتباه:
${context[AgentName.EngagementAnalyst]}

التحليل الأكاديمي:
${context[AgentName.AcademicAnalyst]}`,
    notification: {
        title: 'تم إنشاء توصيات التعاون',
        message: 'تم اقتراح التوصية الرئيسية للتعاون.'
    }
  },
  {
    name: 'إنشاء التقرير النهائي',
    description: 'تجميع جميع التحليلات في تقرير شامل ومنظم للمعلم.',
    agent: AgentName.ReportGenerator,
    geminiConfig: {
      responseMimeType: "application/json",
    },
    getPrompt: (context) => `أنت وكيل متخصص في إنشاء تقارير شاملة للمعلمين. مهمتك هي تجميع كافة التحليلات السابقة وبيانات الطلاب الأولية في تقرير واحد متكامل ومنظم بتنسيق JSON. التقرير يجب أن يكون بمثابة لوحة معلومات (Dashboard) موجزة للمعلم.

**المتطلبات:**
1.  **لا تضف أي نص خارج كائن الـ JSON.** يجب أن يكون المخرج هو كائن JSON فقط بدون أي markdown.
2.  **التزم بالبنية المحددة بدقة.** استخدم المفاتيح والأنواع الموضحة أدناه.
3.  **قم بتحليل وتلخيص، لا تكتفِ بالنسخ.** استخلص الأفكار الرئيسية من التحليلات السابقة، وقم بتضمين درجات المواد من بيانات الطلاب الأولية في كائن 'math_topics'.

**بنية JSON المطلوبة:**
{
  "summary": {
    "class_focus_average": "[متوسط تركيز الفصل كنسبة مئوية، مثال: '85%']",
    "hardest_topic": "[الموضوع الذي يواجه معظم الطلاب صعوبة فيه، بناءً على تحليل الأداء الأكاديمي]",
    "student_to_help": "[اسم الطالب الذي يظهر أداءً ممتازًا ويمكنه مساعدة الآخرين]",
    "key_recommendation": "[أهم توصية عامة من وكيل التعاون]"
  },
  "students": [
    {
      "name": "[اسم الطالب]",
      "focus_level": "[قيمة من: 'High', 'Medium', 'Low']",
      "focus_score_percentage": "[النسبة المئوية للتركيز كرقم، مثال: 95]",
      "weakest_topic": "[أضعف موضوع للطالب]",
      "strongest_topic": "[أقوى موضوع للطالب]",
      "recommendation": "[توصية محددة للطالب من وكيل التعاون]",
      "math_topics": { "[اسم الموضوع الأول]": "[درجة الطالب كرقم]", "[اسم الموضوع الثاني]": "[درجة الطالب كرقم]" }
    }
  ],
  "general_recommendations": [
    "[قائمة بجميع التوصيات العامة من وكيل التعاون كنصوص]"
  ]
}

**البيانات للتحليل:**
1. **بيانات الطلاب الأولية (CSV):**
${context.studentData}

2. **تحليل الانتباه:**
${context[AgentName.EngagementAnalyst]}

3. **التحليل الأكاديمي (يحتوي على أقوى وأضعف المواضيع):**
${context[AgentName.AcademicAnalyst]}

4. **توصيات التعاون:**
${context[AgentName.CollaborationAdvisor]}`,
    notification: {
        title: 'التقرير النهائي جاهز',
        message: 'تم تجميع جميع التحليلات في ملخص شامل.'
    }
  },
];


// --- DYNAMIC TASK for student report ---
export const getStudentReportTask = (student: User, context: Record<string, string>): { prompt: string; task: Task } => {
    const task: Task = {
        name: `إنشاء تقرير للطالب ${student.name}`,
        description: 'إنشاء تقرير شخصي ومحفز للطالب بناءً على جميع التحليلات المتاحة.',
        agent: AgentName.StudentReportAgent,
        getPrompt: () => "This is handled dynamically below.",
        notification: { title: '', message: '' } // Not used for this task
    };

    const prompt = `أنت وكيل متخصص في كتابة تقارير شخصية وداعمة للطلاب. مهمتك هي تحليل البيانات الشاملة للطالب **${student.name}** وتقديم تقرير ودود ومحفز بتنسيق JSON. استخدم لغة إيجابية وركز على النمو والتحسين.

**المتطلبات:**
1.  **المخرج يجب أن يكون كائن JSON فقط.** لا تضف أي نص أو تعليقات خارجه.
2.  **خاطب الطالب مباشرة** في رسائلك (مثال: "تقريرك يظهر أن...")
3.  **التزم بالبنية المحددة بدقة.**

**بنية JSON المطلوبة:**
{
  "greeting": "مرحباً ${student.name}، إليك تقرير أدائك الشخصي!",
  "focus_summary": {
    "percentage": ${Math.round((student.focus_score || 0) * 100)},
    "message": "[اكتب رسالة بناءً على نسبة التركيز. إذا كانت عالية، امدح الطالب. إذا كانت منخفضة، قدم تشجيعًا لطيفًا حول كيفية تحسينها.]"
  },
  "academic_summary": {
    "strongest_topic": "[حدد أقوى موضوع للطالب من التحليل الأكاديمي]",
    "weakest_topic": "[حدد أضعف موضوع للطالب من التحليل الأكاديمي]",
    "feedback": "[لخص الملاحظات الأكاديمية للطالب، وادمج نتيجة الاختبار القصير ('math_quiz_result') في تحليلك. مثلاً: 'أداؤك في الاختبار يظهر أنك بدأت تفهم الموضوع بشكل أفضل!']"
  },
  "recommendations": [
    "[توصية شخصية #1: حول كيفية تحسين التركيز]",
    "[توصية شخصية #2: حول كيفية تقوية الموضوع الأضعف]",
    "[توصية شخصية #3: توصية من وكيل التعاون إذا كانت تنطبق على هذا الطالب]"
  ]
}

**البيانات لتحليلها:**
1.  **بيانات الطالب المحددة:**
    - الاسم: ${student.name}
    - درجة التركيز: ${student.focus_score}
    - درجات المواضيع: ${JSON.stringify(student.math_topics || {})}
    - نتيجة الاختبار القصير: ${student.math_quiz_result}
    - ملاحظات سابقة: "${student.exam_feedback}"

2.  **تحليل الفصل الشامل (للسياق):**
    - تحليل الانتباه العام: ${context[AgentName.EngagementAnalyst]}
    - التحليل الأكاديمي العام: ${context[AgentName.AcademicAnalyst]}
    - توصيات التعاون: ${context[AgentName.CollaborationAdvisor]}
    `;

    return { prompt, task };
};