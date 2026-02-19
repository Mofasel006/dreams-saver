import { Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Link, NavLink } from "react-router-dom";
import { LogIn, LogOut, UserPlus, Moon } from "lucide-react";
import type { ReactNode } from "react";

export function MainLayout() {
  const { user, signOut, loading } = useAuth();

  return (
    <div className="layout">
      <header className="layout-header">
        <Link to="/" className="layout-brand">
          <Moon className="icon-brand" />
          Dream's Saver
        </Link>
        <nav className="layout-nav">
          {user ? (
            <>
              <NavLink to="/dreams" end>
                Dreams
              </NavLink>
              <NavLink to="/dreams/new">New dream</NavLink>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => signOut()}
                aria-label="Sign out"
              >
                <LogOut size={18} />
                Sign out
              </button>
            </>
          ) : !loading ? (
            <>
              <Link to="/sign-in" className="btn btn-ghost">
                <LogIn size={18} />
                Sign in
              </Link>
              <Link to="/sign-up" className="btn btn-primary">
                <UserPlus size={18} />
                Sign up
              </Link>
            </>
          ) : null}
        </nav>
      </header>
      <main className="layout-main">
        <Outlet />
      </main>
    </div>
  );
}

export function LayoutContainer({ children }: { children: ReactNode }) {
  return <div className="layout-container">{children}</div>;
}
