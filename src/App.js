import React, { useState, useEffect } from "react";
import { MdLightMode } from "react-icons/md";
import { MdDarkMode } from "react-icons/md";
import { IoCloudUploadOutline } from "react-icons/io5";
import { FaFile } from "react-icons/fa6";
import "./App.css";

const API_URL = "https://atsbackend-aews.onrender.com/audit-resume";

function App() {
  const [theme, setTheme] = useState("light");
  const [file, setFile] = useState(null);
  const [experience, setExperience] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    const systemPrefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    setTheme(systemPrefersDark ? "dark" : "light");
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "light" ? "dark" : "light"));

  // --- Helpers ---
  const getScoreColor = (score) => {
    if (score <= 50) return "#FF3B30";
    if (score <= 70) return "#FF9500";
    if (score <= 90) return "#FFCC00";
    return "#34C759";
  };

  const formatKey = (str) =>
    str.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

  // --- Handlers ---
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please upload a PDF resume.");
      return;
    }
    if (!experience) {
      setError("Please select your experience level.");
      return;
    }

    setIsAnalyzing(true);
    setResults(null);
    setError(null);

    const formData = new FormData();
    formData.append("pdf", file);
    formData.append("candidate_type", experience);
    formData.append("job_role", jobDescription);

    try {
      const response = await fetch(API_URL, { method: "POST", body: formData });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Analysis failed.");

      setResults(data);
      setTimeout(() => {
        document
          .querySelector(".results-container")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
      setFile(null);
      setExperience("");
      setJobDescription("");
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <div className="nav-content">
          <div className="logo">ATS Audit.</div>
          <>
            <button className="theme-toggle" onClick={toggleTheme}>
              {theme === "light" ? <MdDarkMode /> : <MdLightMode />}
            </button>
          </>
        </div>
      </header>

      <main>
        <div className="hero">
          <div className="hero-badge">✨ 95% Matching Accuracy</div>
          <h1>Beat the Application Robots.</h1>
          <p className="subtitle">
            Don't let an algorithm reject your dream job. <br />
            Get a detailed breakdown and actionable feedback in seconds.
          </p>

          <div className="hero-steps">
            <div className="step">
              <span className="step-num">1</span> Upload PDF
            </div>
            <div className="step">
              <span className="step-num">2</span> Set Details
            </div>
            <div className="step">
              <span className="step-num">3</span> Get Score
            </div>
          </div>
        </div>

        <section className="card">
          {error && (
            <div className="error-banner">
              <span>⚠️</span> {error}
            </div>
          )}

          <div className="form-group">
            <label>1. Upload Resume (PDF)</label>
            <div
              className={`drop-zone ${dragActive ? "drag-active" : ""}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => document.getElementById("fileInput").click()}
            >
              <input
                id="fileInput"
                type="file"
                accept=".pdf"
                hidden
                onChange={(e) => {
                  if (e.target.files[0]) setFile(e.target.files[0]);
                }}
              />
              {file ? (
                <div className="file-info">
                  <span
                    style={{
                      fontSize: "2rem",
                      display: "block",
                      marginBottom: "10px",
                    }}
                  >
                    <FaFile />
                  </span>
                  {file.name}
                </div>
              ) : (
                <>
                  <span
                    style={{
                      fontSize: "2rem",
                      marginBottom: "10px",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <IoCloudUploadOutline />
                  </span>
                  <p style={{ color: "var(--text-secondary)" }}>
                    <strong>Click to upload</strong> or drag PDF
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>2. Years of Experience</label>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className={!experience ? "placeholder" : ""}
            >
              <option value="" disabled>
                Select your experience level...
              </option>
              <option value="intern">Internship / Student</option>
              <option value="entry">Entry Level (0 - 2 Years)</option>
              <option value="mid">Mid Level (3 - 5 Years)</option>
              <option value="senior">Senior Level (5 - 8 Years)</option>
              <option value="expert">Expert / Lead (8+ Years)</option>
            </select>
          </div>

          <div className="form-group">
            <label>3. Job Description (Optional but Recommended)</label>
            <textarea
              placeholder="Paste the Job Description here to analyze keyword matching..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            ></textarea>
          </div>

          <button
            className="btn-analyze"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? "Processing..." : "Analyze Resume"}
          </button>

          {results && (
            <div className="results-container">
              <div className="score-row">
                <div>
                  <div
                    style={{
                      color: "var(--text-secondary)",
                      marginBottom: "5px",
                      textTransform: "uppercase",
                      fontWeight: "700",
                      fontSize: "0.8rem",
                    }}
                  >
                    {results.rating} Match
                  </div>
                  <div
                    className="score-big"
                    style={{ color: getScoreColor(results.score) }}
                  >
                    {results.score}%
                  </div>
                </div>
                <div
                  style={{
                    width: "90px",
                    height: "90px",
                    borderRadius: "50%",
                    background: `conic-gradient(${getScoreColor(
                      results.score
                    )} ${results.score}%, var(--bg-input-focus) 0)`,
                  }}
                ></div>
              </div>

              <div
                style={{
                  fontStyle: "italic",
                  color: "var(--text-secondary)",
                  marginBottom: "30px",
                }}
              >
                "{results.notes}"
              </div>

              <div className="section-title">Score Breakdown</div>
              <div>
                {Object.entries(results.breakdown).map(([key, value]) => (
                  <div key={key} className="breakdown-item">
                    <span className="breakdown-label">{formatKey(key)}</span>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${value}%`,
                          backgroundColor: getScoreColor(value),
                        }}
                      ></div>
                    </div>
                    <span className="breakdown-score">{value}</span>
                  </div>
                ))}
              </div>

              {results.missing_sections &&
                Object.keys(results.missing_sections).length > 0 && (
                  <>
                    <div className="section-title">
                      Critical Missing Sections
                    </div>
                    {Object.entries(results.missing_sections).map(
                      ([key, msg]) => (
                        <div key={key} className="missing-section-alert">
                          <strong>{formatKey(key)}:</strong> {msg}
                        </div>
                      )
                    )}
                  </>
                )}

              <div className="section-title">Skills Gap</div>
              <div className="skills-container">
                {results.present_skills?.map((s, i) => (
                  <span key={i} className="skill-tag skill-present">
                    ✓ {s}
                  </span>
                ))}
                {results.missing_skills?.map((s, i) => (
                  <span key={i} className="skill-tag skill-missing">
                    + {s}
                  </span>
                ))}
              </div>

              <div className="section-title">How to Improve</div>
              {results.improvement_suggestions?.map((s, i) => (
                <div key={i} className="suggestion-item">
                  {s}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>
          Designed for ATS Validation. <br />
          Minimal. Private. Secure.
        </p>
      </footer>
    </div>
  );
}

export default App;
