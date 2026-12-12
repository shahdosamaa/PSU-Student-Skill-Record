import { Link } from "react-router-dom";
import "./UniversityBrand.css";

import psuLogo from "../../assets/psu-logo.svg";

function UniversityBrand() {
  return (
    <Link to="/" className="university-brand">
      <img
        src={psuLogo}
        alt="Port Said University Logo"
        className="brand-logo"
      />

      <span className="brand-name">
        <strong>Port Said University</strong>
        <small>Student Skill Record</small>
      </span>
    </Link>
  );
}

export default UniversityBrand;
