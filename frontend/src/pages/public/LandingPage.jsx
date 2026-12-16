import { Link } from "react-router-dom";
import "./LandingPage.css";

import Navbar from "../../components/layout/Navbar";
import heroImage from "../../assets/hero.png";

const recordTypes = [
  {
    number: "01",
    title: "Courses & Certifications",
    description: "Document courses, certificates, and learning experiences.",
  },
  {
    number: "02",
    title: "Training & Internships",
    description:
      "Keep track of your practical training and internship experience.",
  },
  {
    number: "03",
    title: "Projects",
    description: "Showcase your academic and personal projects.",
  },
  {
    number: "04",
    title: "Workshops & Events",
    description: "Record workshops, events, and university activities.",
  },
  {
    number: "05",
    title: "Technical & Soft Skills",
    description: "Build a structured record of your skills and abilities.",
  },
  {
    number: "06",
    title: "Competitions & Awards",
    description: "Highlight competitions, awards, and achievements.",
  },
  {
    number: "07",
    title: "Professional Links",
    description:
      "Connect your approved LinkedIn, GitHub, and Behance profiles.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create Your Profile",
    description: "Set up your personal university profile.",
  },
  {
    number: "02",
    title: "Document Your Journey",
    description: "Add your skills, courses, projects, and experiences.",
  },
  {
    number: "03",
    title: "Build Your Record",
    description: "Track reviewed records and showcase your achievements.",
  },
];

function LandingPage() {
  return (
    <main className="landing-page">
      {/* NAVBAR */}
      <Navbar
        links={[
          { label: "Home", href: "#home" },
          { label: "About", href: "#about" },
          { label: "Record Categories", href: "#records" },
          { label: "How It Works", href: "#how-it-works" },
        ]}
        actions={[
          { label: "Log In", to: "/login", variant: "login" },
          { label: "Get Started", to: "/register", variant: "register" },
        ]}
      />

      {/* HERO SECTION */}
      <section className="hero-section" id="home">
        <div className="hero-container">
          <div className="hero-content">
            <span className="eyebrow">
              PORT SAID UNIVERSITY · STUDENT PLATFORM
            </span>

            <h1>
              More Than a Degree.
              <span> A Record of Your Achievements.</span>
            </h1>

            <p>
              Your university journey is more than grades and exams. Document
              your skills, courses, projects, training, and achievements in one
              structured digital record.
            </p>

            <div className="hero-buttons">
              <Link to="/register" className="button-primary">
                Create Your Record <span>→</span>
              </Link>

              <a href="#about" className="button-secondary">
                Explore the Platform
              </a>
            </div>

            <div className="hero-note">
              <span className="note-line" />
              <span>
                Build your university journey — one achievement at a time.
              </span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-frame">
              <img
                src={heroImage}
                alt="University campus"
                className="hero-image"
              />

              <div className="image-caption">
                <span className="caption-label">YOUR UNIVERSITY JOURNEY</span>
                <strong>Every achievement has a place.</strong>
              </div>
            </div>

            <div className="visual-decoration" />
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about-section" id="about">
        <div className="about-heading">
          <span className="eyebrow">ABOUT THE PLATFORM</span>

          <h2>
            What if every student graduated with
            <span> more than a transcript?</span>
          </h2>
        </div>

        <div className="about-description">
          <p>
            PSU Student Skill Record is a web application that helps students
            create and manage a structured digital record of the skills,
            experiences, and achievements they gain throughout their university
            years.
          </p>

          <p>
            It brings academic activities and personal accomplishments together,
            helping students build a professional profile that grows with them.
          </p>
        </div>
      </section>

      {/* RECORD CATEGORIES */}
      <section className="records-section" id="records">
        <div className="section-heading">
          <span className="eyebrow">YOUR DIGITAL RECORD</span>

          <h2>Every achievement matters.</h2>

          <p>
            Organize the different parts of your university journey in one
            place.
          </p>
        </div>

        <div className="record-grid">
          {recordTypes.map((record) => (
            <article className="landing-record-card" key={record.number}>
              <span className="landing-record-number">{record.number}</span>

              <div className="landing-record-rule" />

              <h3>{record.title}</h3>
              <p>{record.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="steps-section" id="how-it-works">
        <div className="section-heading">
          <span className="eyebrow">HOW IT WORKS</span>
          <h2>Your journey, organized step by step.</h2>
        </div>

        <div className="steps-grid">
          {steps.map((step) => (
            <article className="step-item" key={step.number}>
              <span className="step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* TRUST SECTION */}
      <section className="trust-section">
        <div className="trust-content">
          <span className="eyebrow">STRUCTURED & CONTROLLED CONTENT</span>

          <h2>Your record. Organized and reviewed.</h2>

          <p>
            Records are organized using predefined categories and approved skill
            lists. Submitted records can be reviewed before appearing in your
            professional student profile.
          </p>

          <p>
            Supported image formats, file size limits, and approved professional
            links help keep your digital record structured and secure.
          </p>
        </div>

        <div className="trust-mark">
          <span>PSU</span>
          <small>STUDENT SKILL RECORD</small>
          <div className="trust-line" />
          <strong>A record that grows with you.</strong>
        </div>
      </section>

      {/* CLOSING SECTION */}
      <section className="closing-section">
        <span className="eyebrow">START BUILDING YOUR STORY</span>

        <h2>Make every university experience count.</h2>

        <p>
          Start documenting the skills and achievements that shape your future.
        </p>

        <Link to="/register" className="button-light">
          Create Your Student Record <span>→</span>
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-brand">
          <div>
            <strong>Port Said University</strong>
            <small>Student Skill Record</small>
          </div>
        </div>

        <p>Build your university journey — one achievement at a time.</p>

        <span className="footer-copy">
          © {new Date().getFullYear()} Student Skill Record
        </span>
      </footer>
    </main>
  );
}

export default LandingPage;
