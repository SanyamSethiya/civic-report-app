import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Home from "./pages/Home";
import ReportIssue from "./pages/ReportIssue";
import PublicMap from "./pages/PublicMap";
import StaffDashboard from "./pages/StaffDashboard";
import Profile from "./pages/Profile";
import Leaderboard from "./pages/Leaderboard";
import MyIssues from "./pages/MyIssues";
import ResolvedIssues from "./pages/ResolvedIssues";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-paper dark:bg-ink-navy transition-colors">
            <Navbar />
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/home" element={<Home />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/login" element={<Login />} />
                <Route path="/report" element={<ReportIssue />} />
                <Route path="/map" element={<PublicMap />} />
                <Route path="/my-issues" element={<MyIssues />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/resolved" element={<ResolvedIssues />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/dashboard" element={<StaffDashboard />} />
              </Routes>
            </div>
            <footer className="text-center text-xs text-gray-400 py-6 border-t border-gray-200 dark:border-white/10">
              FixMyStreet — built to help neighborhoods get things fixed faster.
            </footer>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
