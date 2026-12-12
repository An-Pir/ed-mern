import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Button from "./Button";

const NavBar = () => {
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem("Token")),
  );

  useEffect(() => {
    const syncAuth = () => {
      setIsAuthenticated(Boolean(localStorage.getItem("Token")));
    };

    syncAuth();

    window.addEventListener("storage", syncAuth);
    window.addEventListener("authChange", syncAuth);

    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("authChange", syncAuth);
    };
  }, [location.pathname]);

  if (isAuthenticated) {
    return null;
  }
  return (
    <nav className="mt-6 px-6 py-2  flex gap-6">
      {location.pathname !== "/login" && (
        <Link to="/login">
          <Button variant="secondary">Вход</Button>
        </Link>
      )}
      {location.pathname !== "/register" && (
        <Link to="/register">
          <Button variant="secondary">Регистрация</Button>
        </Link>
      )}
    </nav>
  );
};

export default NavBar;
