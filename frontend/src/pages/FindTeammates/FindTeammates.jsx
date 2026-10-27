import { useEffect, useMemo, useState } from "react";
import {
FaSearch,
FaUsers,
FaCode,
FaGraduationCap,
FaUserFriends,
FaSyncAlt,
} from "react-icons/fa";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import "./FindTeammates.css";

const API_URL = "http://localhost:8080/api/developers";

function FindTeammates() {
const [developers, setDevelopers] = useState([]);
const [search, setSearch] = useState("");
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const fetchDevelopers = async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    setError("Please log in to discover developers.");
    setLoading(false);
    return;
  }

  setLoading(true);
  setError("");

  try {
    const response = await fetch(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(
        response.status === 401
          ? "Your session has expired. Please log in again."
          : `Unable to load developers (HTTP ${response.status}).`
      );
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Unexpected response from the server.");
    }

    setDevelopers(data);
  } catch (err) {
    setError(
      err.message || "Unable to connect to the server."
    );
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
const fetchDevelopers = async () => {
const token = localStorage.getItem("token");

  if (!token) {
    setError("Please log in to discover developers.");
    setLoading(false);
    return;
  }

  try {
    const response = await fetch(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(
        response.status === 401
          ? "Your session has expired. Please log in again."
          : `Unable to load developers (HTTP ${response.status}).`
      );
    }

    const data = await response.json();

    setDevelopers(Array.isArray(data) ? data : []);
  } catch (err) {
    setError(
      err.message || "Unable to connect to the server."
    );
  } finally {
    setLoading(false);
  }
};

fetchDevelopers();


}, []);

const filteredDevelopers = useMemo(() => {
const query = search.trim().toLowerCase();


if (!query) return developers;

return developers.filter((developer) => {
  const name = developer.fullName || developer.name || "";
  const college = developer.college || "";
  const skills = Array.isArray(developer.skills)
    ? developer.skills.join(" ")
    : developer.skills || "";
  const role = developer.preferredRole || "";
  const interests = Array.isArray(developer.interests)
    ? developer.interests.join(" ")
    : developer.interests || "";

  return [name, college, skills, role, interests]
    .join(" ")
    .toLowerCase()
    .includes(query);
});


}, [developers, search]);

return (
<> <Navbar />


  <main className="find-teammates-page">
    <section className="find-teammates-hero">
      <span className="find-teammates-eyebrow">
        YOUR NEXT COLLABORATION STARTS HERE
      </span>

      <h1>
        Find Your Perfect <span>Teammates</span>
      </h1>

      <p>
        Discover developers, explore their skills, and find
        people who share your interests and project goals.
      </p>

      <div className="find-teammates-search">
        <FaSearch />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, college, skill, or role..."
          aria-label="Search developers"
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
          >
            Clear
          </button>
        )}
      </div>

      <div className="find-teammates-summary">
        <FaUsers />
        <span>
          {loading
            ? "Loading developers..."
            : `${filteredDevelopers.length} developer${
                filteredDevelopers.length !== 1 ? "s" : ""
              } found`}
        </span>
      </div>
    </section>

    <section className="find-teammates-content">
      <div className="find-teammates-heading">
        <div>
          <h2>Discover Developers</h2>
          <p>Find people to build something great together.</p>
        </div>

        <div className="find-teammates-actions">
  <span className="find-teammates-live-badge">
    <span className="find-teammates-live-dot" />
    Developer Directory
  </span>

  <button
    type="button"
    className="find-teammates-refresh"
    onClick={fetchDevelopers}
    disabled={loading}
  >
    <FaSyncAlt className={loading ? "find-teammates-spinner" : ""} />
    Refresh
  </button>
</div>
      </div>

      {loading && (
        <div className="find-teammates-message">
          <FaSyncAlt className="find-teammates-spinner" />
          <h3>Finding developers...</h3>
          <p>Loading profiles from HackMate.</p>
        </div>
      )}

      {!loading && error && (
        <div className="find-teammates-message error">
          <h3>Couldn't load developers</h3>
          <p>{error}</p>
          <button
  type="button"
  onClick={fetchDevelopers}
  disabled={loading}
>
  Try Again
</button>
        </div>
      )}

      {!loading && !error && filteredDevelopers.length === 0 && (
        <div className="find-teammates-message">
          <FaUserFriends className="find-teammates-empty-icon" />
          <h3>
            {search
              ? "No matching developers found"
              : "No developer profiles yet"}
          </h3>
          <p>
            {search
              ? "Try another name, skill, college, or role."
              : "Complete your profile and invite other developers to join HackMate."}
          </p>
        </div>
      )}

      {!loading && !error && filteredDevelopers.length > 0 && (
        <div className="developer-grid">
          {filteredDevelopers.map((developer, index) => {
            const name =
              developer.fullName ||
              developer.name ||
              "Developer";

            const skills = Array.isArray(developer.skills)
              ? developer.skills
              : developer.skills
                ? [developer.skills]
                : [];

            const interests = Array.isArray(developer.interests)
              ? developer.interests
              : developer.interests
                ? [developer.interests]
                : [];

            const initials = name
              .split(" ")
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0])
              .join("")
              .toUpperCase();

            return (
              <article
                className="developer-card"
                key={developer.id || developer.email || index}
              >
                <div className="developer-card-top">
                  <div className="developer-avatar">
                    {initials}
                  </div>

                  <span className="developer-role">
                    {developer.preferredRole || "Open to collaborate"}
                  </span>
                </div>

                <h3>{name}</h3>

                <p className="developer-college">
                  <FaGraduationCap />
                  {developer.college || "College not specified"}
                </p>

                <div className="developer-experience">
                  {developer.experienceLevel ||
                    "Experience not specified"}
                </div>

                <div className="developer-card-section">
                  <h4>
                    <FaCode /> Technical Skills
                  </h4>

                  <div className="developer-tags">
                    {skills.length > 0 ? (
                      skills.map((skill) => (
                        <span key={skill}>{skill}</span>
                      ))
                    ) : (
                      <span>Not specified</span>
                    )}
                  </div>
                </div>

                {interests.length > 0 && (
                  <div className="developer-card-section">
                    <h4>Interests</h4>

                    <div className="developer-tags interests">
                      {interests.map((interest) => (
                        <span key={interest}>{interest}</span>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="developer-request-button"
                  disabled
                  title="Team requests will be enabled in the next development step."
                >
                  Team Requests Coming Soon
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  </main>

  <Footer />
</>


);
}

export default FindTeammates;
