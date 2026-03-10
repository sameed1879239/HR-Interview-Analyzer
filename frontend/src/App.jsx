import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar/Navbar.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Interview from "./pages/Interview.jsx";
import Result from "./pages/Result.jsx";
import History from "./pages/History.jsx";
import GroupDiscussionTopic from "./pages/GroupDiscussionTopic.jsx";
import LiveDiscussion from "./pages/LiveDiscussion.jsx";
import GDScorecard from "./pages/GDScorecard.jsx";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-loader"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-loader"><div className="spinner" /></div>;

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/interview" element={<ProtectedRoute><Interview /></ProtectedRoute>} />
        <Route path="/result" element={<ProtectedRoute><Result /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
        <Route path="/group-discussion" element={<ProtectedRoute><GroupDiscussionTopic /></ProtectedRoute>} />
        <Route path="/gd-live" element={<ProtectedRoute><LiveDiscussion /></ProtectedRoute>} />
        <Route path="/gd-scorecard" element={<ProtectedRoute><GDScorecard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;