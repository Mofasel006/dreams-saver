import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { LayoutContainer } from "@/layouts/MainLayout";

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <LayoutContainer>
        <p>Loading…</p>
      </LayoutContainer>
    );
  }

  if (user) {
    return <Navigate to="/dreams" replace />;
  }

  return (
    <LayoutContainer>
      <div className="home-hero">
        <h1>Dream's Saver</h1>
        <p>Save and explore your dreams. Sign in or create an account to get started.</p>
        <div className="home-actions">
          <Link to="/sign-in" className="btn btn-primary">
            Sign in
          </Link>
          <Link to="/sign-up" className="btn btn-ghost">
            Sign up
          </Link>
        </div>
      </div>
    </LayoutContainer>
  );
}
