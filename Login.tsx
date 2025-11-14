import React, { useState } from 'react';

interface LoginProps {
  onLogin: (username: string, password: string) => boolean;
  error: string | null;
}

export const Login: React.FC<LoginProps> = ({ onLogin, error }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;
    setIsLoading(true);
    // Simulate network delay
    setTimeout(() => {
        const success = onLogin(username, password);
        if (!success) {
            setIsLoading(false);
        }
    }, 500);
  };

  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-full max-w-md p-8 space-y-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200">
        <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900">تسجيل الدخول إلى Rakeezah</h2>
            <p className="mt-2 text-sm text-slate-600">أدخل بياناتك للوصول إلى لوحة التحكم</p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md -space-y-px">
            <div>
              <label htmlFor="username" className="sr-only">اسم المستخدم</label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm rounded-t-md"
                placeholder="اسم المستخدم"
              />
            </div>
            <div>
              <label htmlFor="password-input" className="sr-only">كلمة المرور</label>
              <input
                id="password-input"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm rounded-b-md"
                placeholder="كلمة المرور"
              />
            </div>
          </div>

          {error && (
            <div className="text-center text-sm text-rose-600">
                {error}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                'تسجيل الدخول'
              )}
            </button>
          </div>
        </form>
         <div className="text-center text-xs text-slate-500 pt-4 border-t border-slate-200">
            <p className="font-bold">بيانات الدخول التجريبية:</p>
            <p>المعلم: <code className="bg-slate-100 text-indigo-700 p-1 rounded">teacher</code> / <code className="bg-slate-100 text-indigo-700 p-1 rounded">password123</code></p>
            <p>طالب (مثال): <code className="bg-slate-100 text-emerald-700 p-1 rounded">fahad</code> / <code className="bg-slate-100 text-emerald-700 p-1 rounded">student123</code></p>
        </div>
      </div>
    </div>
  );
};