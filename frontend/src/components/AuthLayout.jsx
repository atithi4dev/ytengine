import { Link } from "react-router-dom";

export default function AuthLayout({ children }) {
  return (
    <main className="auth-layout">
      <img className="auth-art" src="/stage.jpg" alt="" />
      <div className="auth-content">
        <Link to="/" className="brand">
          <img src="/logo.png" alt="" />
          <span>Amplify</span>
        </Link>
        {children}
      </div>
    </main>
  );
}
