import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Library from "./pages/Library";
import CoursePlayer from "./pages/CoursePlayer";
import PaymentSuccess from "./pages/PaymentSuccess";
import Account from "./pages/Account";
import FifteenQuestions from "./pages/FifteenQuestions";
import FifteenQuestionsThankYou from "./pages/FifteenQuestionsThankYou";
import FreePreviewOptIn from "./pages/FreePreviewOptIn";
import Enroll from "./pages/Enroll";
import AdminLeads from "./pages/AdminLeads";
import AdminDrips from "./pages/AdminDrips";
import AdminAnalytics from "./pages/AdminAnalytics";
import NotFound from "./pages/NotFound";
import ScrollToTop from "./components/ScrollToTop";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/library" element={<ProtectedRoute><Library /></ProtectedRoute>} />
            <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
            <Route path="/course/:courseId" element={<CoursePlayer />} />
            <Route path="/course/:courseId/:lessonId" element={<CoursePlayer />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/fifteenquestions" element={<FifteenQuestions />} />
            <Route path="/fifteenquestions-thankyou" element={<FifteenQuestionsThankYou />} />
            <Route path="/enroll" element={<Enroll />} />
            <Route path="/preview" element={<FreePreviewOptIn />} />
            <Route path="/admin/leads" element={<ProtectedRoute><AdminLeads /></ProtectedRoute>} />
            <Route path="/admin/drips" element={<ProtectedRoute><AdminDrips /></ProtectedRoute>} />
            <Route path="/admin/analytics" element={<ProtectedRoute><AdminAnalytics /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
