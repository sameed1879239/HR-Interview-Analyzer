import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import "./Navbar.css";

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const nav = useNavigate();

  const handleLogout = () => {
    logout();
    nav("/");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <div className="nav-logo">🎤</div>
        <span>Interview Coach</span>
      </Link>

      <div className="nav-links">
        {user && (
          <>
            <Link to="/" className={`nav-link ${isActive("/") ? "active" : ""}`}>Home</Link>
            <Link to="/interview" className={`nav-link ${isActive("/interview") ? "active" : ""}`}>Interview</Link>
            <Link to="/history" className={`nav-link ${isActive("/history") ? "active" : ""}`}>History</Link>
          </>
        )}
      </div>

      <div className="nav-right">
        {user ? (
          <div className="nav-user">
            <div className="nav-avatar">{user.name?.[0]?.toUpperCase() || "U"}</div>
            <span className="nav-name">{user.name}</span>
            <button className="btn btn-outline nav-logout" onClick={handleLogout}>Sign Out</button>
          </div>
        ) : (
          <Link to="/login" className="btn btn-primary">Sign In</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;