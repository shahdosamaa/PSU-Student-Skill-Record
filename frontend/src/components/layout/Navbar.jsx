import { Link } from "react-router-dom";
import UniversityBrand from "../common/UniversityBrand";
import "./Navbar.css";

function Navbar({ links = [], actions = [] }) {
  return (
    <header className="site-header">
      <nav className="navbar">
        <UniversityBrand />

        {links.length > 0 && (
          <div className="nav-links">
            {links.map((link) =>
              link.href ? (
                <a href={link.href} key={link.label}>
                  {link.label}
                </a>
              ) : (
                <Link to={link.to} key={link.label}>
                  {link.label}
                </Link>
              ),
            )}
          </div>
        )}

        {actions.length > 0 && (
          <div className="nav-actions">
            {actions.map((action) => (
              <Link
                to={action.to}
                className={
                  action.variant === "register"
                    ? "nav-register"
                    : action.variant === "login"
                      ? "nav-login"
                      : "nav-text-link"
                }
                key={action.label}
              >
                {action.label}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
