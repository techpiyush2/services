import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import { NotificationProvider } from './components/common/NotificationProvider'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Surveys from './pages/Surveys'
import SurveyBuilder from './pages/SurveyBuilder'
import FeedbackInbox from './pages/FeedbackInbox'
import Analytics from './pages/Analytics'
import Actions from './pages/Actions'
import Alerts from './pages/Alerts'
import Integrations from './pages/Integrations'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import Pricing from './pages/Pricing'
import Payment from './pages/Payment'
import Onboarding from './pages/Onboarding'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import SurveyDetail from './pages/SurveyDetail'
import Templates from './pages/Templates'
import SuperAdmin from './pages/SuperAdmin'
import Library from './pages/Library'
import Customers from './pages/Customers'
import SubmitSurvey from './pages/SubmitSurvey'

export default function App() {
  return (
    <NotificationProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/submit/:id" element={<SubmitSurvey />} />
          <Route element={<AppShell />}>
            <Route path="/superadmin" element={<SuperAdmin />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/surveys" element={<Surveys />} />
            <Route path="/surveys/builder" element={<SurveyBuilder />} />
            <Route path="/surveys/:id" element={<SurveyDetail />} />
            <Route path="/library" element={<Library />} />
            <Route path="/feedback" element={<FeedbackInbox />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/actions" element={<Actions />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/integrations" element={<Integrations />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </NotificationProvider>
  )
}
