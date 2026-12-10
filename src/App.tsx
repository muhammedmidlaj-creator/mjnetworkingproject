import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import Shell from './components/Shell';
import { Spinner } from './components/ui';
import { AuthProvider, useAuth } from './lib/auth';
import { ToastProvider } from './components/ui';

const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Login })));
const Signup = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Signup })));
const ForgotPassword = lazy(() => import('./pages/Auth').then((m) => ({ default: m.ForgotPassword })));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Library = lazy(() => import('./pages/Library').then((m) => ({ default: m.Library })));
const CourseDetail = lazy(() => import('./pages/Library').then((m) => ({ default: m.CourseDetail })));
const LessonReader = lazy(() => import('./pages/LessonReader'));
const Labs = lazy(() => import('./pages/Labs'));
const Simulator = lazy(() => import('./pages/Simulator'));
const TerminalPage = lazy(() => import('./pages/TerminalPage'));
const PacketLab = lazy(() => import('./pages/PacketLab'));
const DeviceLabs = lazy(() => import('./pages/DeviceLabs'));
const Missions = lazy(() => import('./pages/Missions').then((m) => ({ default: m.Missions })));
const MissionDetail = lazy(() => import('./pages/Missions').then((m) => ({ default: m.MissionDetail })));
const Quizzes = lazy(() => import('./pages/Quizzes').then((m) => ({ default: m.Quizzes })));
const QuizRunner = lazy(() => import('./pages/Quizzes').then((m) => ({ default: m.QuizRunner })));
const ExamCenter = lazy(() => import('./pages/Quizzes').then((m) => ({ default: m.ExamCenter })));
const ProgressPage = lazy(() => import('./pages/ProgressPage'));
const Certificates = lazy(() => import('./pages/Certificates').then((m) => ({ default: m.Certificates })));
const VerifyCertificate = lazy(() => import('./pages/Certificates').then((m) => ({ default: m.VerifyCertificate })));
const Resources = lazy(() => import('./pages/Resources'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const Help = lazy(() => import('./pages/Help'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RequireAuth({ children, adminOnly = false }: { children: ReactNode; adminOnly?: boolean }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner label="സെഷൻ പരിശോധിക്കുന്നു…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (adminOnly && user.role !== 'admin') {
    return (
      <div className="mj-card mx-auto mt-10 max-w-md p-6 text-center">
        <p className="text-base font-semibold text-slate-100">അഡ്മിൻ അനുമതി ആവശ്യമാണ്</p>
        <p className="mt-2 text-sm text-slate-400">
          ഈ വിഭാഗം അഡ്മിൻ ഉപയോക്താക്കൾക്ക് മാത്രമുള്ളതാണ്. അഡ്മിൻ അവകാശം ആവശ്യമെങ്കിൽ പ്ലാറ്റ്ഫോം അഡ്മിനെ ബന്ധപ്പെടുക.
        </p>
      </div>
    );
  }
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify" element={<VerifyCertificate />} />

        <Route element={<Shell />}>
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route path="/courses" element={<Library />} />
          <Route path="/courses/:slug" element={<CourseDetail />} />
          <Route path="/lessons/:slug" element={<LessonReader />} />
          <Route path="/labs" element={<Labs />} />
          <Route path="/simulator" element={<Simulator />} />
          <Route path="/terminal" element={<TerminalPage />} />
          <Route path="/packet-lab" element={<PacketLab />} />
          <Route path="/device-labs" element={<DeviceLabs />} />
          <Route path="/missions" element={<Missions />} />
          <Route path="/missions/:id" element={<MissionDetail />} />
          <Route path="/quizzes" element={<Quizzes />} />
          <Route path="/quizzes/:id" element={<QuizRunner />} />
          <Route path="/exam" element={<ExamCenter />} />
          <Route
            path="/progress"
            element={
              <RequireAuth>
                <ProgressPage />
              </RequireAuth>
            }
          />
          <Route
            path="/certificates"
            element={
              <RequireAuth>
                <Certificates />
              </RequireAuth>
            }
          />
          <Route path="/resources" element={<Resources />} />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />
          <Route path="/settings" element={<Settings />} />
          <Route path="/help" element={<Help />} />
          <Route
            path="/admin"
            element={
              <RequireAuth adminOnly>
                <Admin />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
