import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaSearch,
  FaTrophy,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaExternalLinkAlt,
  FaLaptopCode,
  FaFilter,
  FaUsers,
  FaCode,
  FaSyncAlt,
} from "react-icons/fa";

import { Link } from "react-router-dom";

import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";

import "./Hackathons.css";

const API_URL = "http://localhost:8080/api/hackathons";

const categories = [
  "All Categories",
  "Technology",
  "AI / ML",
  "Blockchain",
  "Innovation",
];

const modes = ["All Modes", "Online", "In-person", "Hybrid"];

const formatDate = (value) => {
  if (!value) return "Check official website";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getCategory = (item) => {
  const text = [
    item.title,
    item.organiser,
    item.platform,
    item.type,
  ]
    .join(" ")
    .toLowerCase();

  if (/blockchain|ethereum|web3|crypto|defi/.test(text)) {
    return "Blockchain";
  }

  if (/artificial intelligence|\bai\b|machine learning|\bml\b|data science|generative/.test(text)) {
    return "AI / ML";
  }

  if (/innovation|startup|social impact|entrepreneur/.test(text)) {
    return "Innovation";
  }

  return "Technology";
};

const getMode = (value) => {
  const mode = (value || "").toUpperCase();

  if (mode.includes("HYBRID")) return "Hybrid";

  if (
    mode.includes("IN_PERSON") ||
    mode.includes("IN-PERSON") ||
    mode.includes("OFFLINE")
  ) {
    return "In-person";
  }

  return "Online";
};

const mapHackathon = (item) => {
  const deadline = item.deadline || "";

  const prize =
    item.prize?.inr != null
      ? `₹${Number(item.prize.inr).toLocaleString("en-IN")}`
      : item.prize?.label || "Check official listing";

  const eligibility = Array.isArray(item.eligibility)
    ? item.eligibility.join(", ")
    : item.eligibility || "Check official eligibility";

  const tags = [
    item.platform,
    item.type,
    item.kind,
  ].filter(Boolean);

  return {
    id: item.id,
    name: item.title || "Untitled Hackathon",
    organizer: item.organiser || "Organizer not specified",
    category: getCategory(item),
    mode: getMode(item.mode),
    location: item.city || "Online",
    date: deadline
      ? `Registration deadline: ${formatDate(deadline)}`
      : "Check official website",
    deadline,
    deadlineLabel: deadline
      ? formatDate(deadline)
      : "Check official listing",
    prize,
    fee: item.fee || "Check official listing",
    description:
      `${item.platform || "Hackathon"} opportunity. ` +
      `Team size: ${item.team || "Not specified"}. ` +
      `Explore the official listing for complete details.`,
    tags,
    url: item.url || item.shareUrl || "#",
    eligibility,
    registered: item.registered ?? null,
    platform: item.platform || "Other",
    shareUrl: item.shareUrl,
  };
};

function Hackathons() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [mode, setMode] = useState("All Modes");

  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const fetchHackathons = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}?limit=50`);

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();

      if (!Array.isArray(data.listings)) {
        throw new Error("Unexpected API response format.");
      }

      const mappedHackathons = data.listings.map(mapHackathon);

      setHackathons(mappedHackathons);

      setLastUpdated(
        data.refreshedAt
          ? new Date(data.refreshedAt).toLocaleString("en-IN")
          : new Date().toLocaleString("en-IN")
      );
    } catch (err) {
      console.error("Hackathon API error:", err);
      setError(
        "Unable to load live hackathons. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHackathons();

    // Refresh listings every 15 minutes.
    const interval = setInterval(fetchHackathons, 15 * 60 * 1000);

    return () => clearInterval(interval);
  }, [fetchHackathons]);

  const filteredHackathons = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return hackathons.filter((hackathon) => {
      const searchableText = [
        hackathon.name,
        hackathon.organizer,
        hackathon.description,
        hackathon.location,
        hackathon.date,
        hackathon.deadlineLabel,
        hackathon.prize,
        hackathon.fee,
        hackathon.eligibility,
        hackathon.platform,
        ...hackathon.tags,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(keyword);

      const matchesCategory =
        category === "All Categories" ||
        hackathon.category === category;

      const matchesMode =
        mode === "All Modes" ||
        hackathon.mode === mode;

      return matchesSearch && matchesCategory && matchesMode;
    });
  }, [hackathons, search, category, mode]);

  const clearFilters = () => {
    setSearch("");
    setCategory("All Categories");
    setMode("All Modes");
  };

  return (
    <>
      <Navbar />

      <main className="hackathons-page">

        {/* Hero Section */}
        <section className="hackathons-hero">
          <div className="hackathons-hero-content">

            <span className="hackathons-badge">
              <FaTrophy />
              DISCOVER. COLLABORATE. BUILD.
            </span>

            <h1>
              Find Your Next
              <br />
              <span>Hackathon.</span>
            </h1>

            <p>
              Discover hackathon opportunities, explore new technologies,
              and find events that match your interests.
            </p>

            <a
              href="#explore-hackathons"
              className="hackathons-primary-btn"
            >
              Explore Hackathons <FaLaptopCode />
            </a>

            <div className="hackathons-hero-note">
              <FaUsers />
              <span>
                Find a challenge, build your skills, and turn ideas into impact.
              </span>
            </div>

          </div>

          <div className="hackathons-hero-visual">
            <div className="hackathons-visual-card">

              <div className="hackathons-visual-icon">
                <FaTrophy />
              </div>

              <span className="hackathons-visual-label">
                YOUR NEXT CHALLENGE
              </span>

              <h3>Ideas into Impact</h3>

              <p>
                Meet developers, solve real-world problems, and create
                projects worth showcasing.
              </p>

              <div className="hackathons-visual-points">
                <div>
                  <FaUsers />
                  <span>Find teammates</span>
                </div>

                <div>
                  <FaCode />
                  <span>Build projects</span>
                </div>

                <div>
                  <FaTrophy />
                  <span>Showcase your work</span>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Explore Section */}
        <section
          className="hackathons-explore"
          id="explore-hackathons"
        >

          <div className="hackathons-section-heading">

            <span className="hackathons-eyebrow">
              EXPLORE OPPORTUNITIES
            </span>

            <h2>
              Find an event that
              <br />
              <span>matches your interests.</span>
            </h2>

            <p>
              Search hackathons by name, technology, organizer, deadline,
              prize, or participation mode.
            </p>

          </div>

          {/* Live API Status */}
          <div className="hackathons-results-heading">
            <div>
              <h3>Live Hackathon Opportunities</h3>

              <p>
                {hackathons.length} opportunities available
              </p>

              {lastUpdated && (
                <small>
                  Last API refresh: {lastUpdated}
                </small>
              )}
            </div>

            <button
              type="button"
              onClick={fetchHackathons}
              disabled={loading}
              className="hackathons-primary-btn"
              style={{
                border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.6 : 1,
              }}
            >
              <FaSyncAlt
                style={{
                  marginRight: "8px",
                  animation: loading ? "spin 1s linear infinite" : "none",
                }}
              />
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {/* Search and Filters */}
          <div className="hackathons-filter-panel">

            <div className="hackathons-search-box">
              <FaSearch />

              <input
                type="text"
                placeholder="Search events, technologies, deadlines, or prizes..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search hackathons"
              />

              {search && (
                <button
                  type="button"
                  className="hackathons-clear-search"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div className="hackathons-select-wrapper">
              <FaFilter />

              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                aria-label="Filter by category"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="hackathons-select-wrapper">
              <FaMapMarkerAlt />

              <select
                value={mode}
                onChange={(event) => setMode(event.target.value)}
                aria-label="Filter by participation mode"
              >
                {modes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Results Heading */}
          <div className="hackathons-results-heading">
            <div>
              <h3>Hackathon Opportunities</h3>

              <p>
                {filteredHackathons.length}{" "}
                {filteredHackathons.length === 1
                  ? "opportunity"
                  : "opportunities"}{" "}
                found
              </p>
            </div>

            <span className="hackathons-results-label">
              <span></span>
              LIVE UPDATES
            </span>
          </div>

          {/* Loading State */}
          {loading && hackathons.length === 0 && (
            <div className="hackathons-empty-state">
              <FaSyncAlt />
              <h3>Loading live hackathons...</h3>
              <p>Fetching opportunities from Brabble.</p>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="hackathons-empty-state">
              <h3>Unable to load hackathons</h3>
              <p>{error}</p>

              <button
                type="button"
                onClick={fetchHackathons}
              >
                Try Again
              </button>
            </div>
          )}

          {/* Hackathon Cards */}
          {!error && filteredHackathons.length > 0 && (
            <div className="hackathons-grid">

              {filteredHackathons.map((hackathon) => (

                <article
                  className="hackathon-card"
                  key={hackathon.id}
                >

                  <div className="hackathon-card-top">

                    <div className="hackathon-card-icon">
                      <FaLaptopCode />
                    </div>

                    <span className="hackathon-category">
                      {hackathon.category}
                    </span>

                  </div>

                  <h3>{hackathon.name}</h3>

                  <p className="hackathon-organizer">
                    Organized by {hackathon.organizer}
                  </p>

                  <p className="hackathon-description">
                    {hackathon.description}
                  </p>

                  <div className="hackathon-meta">

                    <div>
                      <FaCalendarAlt />
                      <span>{hackathon.date}</span>
                    </div>

                    <div>
                      <FaMapMarkerAlt />
                      <span>
                        {hackathon.mode} · {hackathon.location}
                      </span>
                    </div>

                    <div>
                      <FaTrophy />
                      <span>{hackathon.prize}</span>
                    </div>

                    {hackathon.registered !== null && (
                      <div>
                        <FaUsers />
                        <span>
                          {hackathon.registered} registered
                        </span>
                      </div>
                    )}

                  </div>

                  <div className="hackathon-fee">
                    <strong>Registration fee:</strong>{" "}
                    {hackathon.fee}
                  </div>

                  <div className="hackathon-deadline">
                    <strong>Deadline / status:</strong>{" "}
                    {hackathon.deadlineLabel}
                  </div>

                  <div className="hackathon-tags">
                    {hackathon.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>

                  <p className="hackathon-eligibility">
                    <strong>Eligibility:</strong>{" "}
                    {hackathon.eligibility}
                  </p>

                  <div className="hackathon-card-footer">

                    <span className="hackathon-location">
                      {hackathon.location}
                    </span>

                    <a
                      href={hackathon.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hackathon-visit-btn"
                      aria-label={`View official details for ${hackathon.name}`}
                    >
                      Register / Details <FaExternalLinkAlt />
                    </a>

                  </div>

                </article>

              ))}

            </div>
          )}

          {/* Empty State */}
          {!loading &&
            !error &&
            filteredHackathons.length === 0 && (
              <div className="hackathons-empty-state">

                <div>
                  <FaSearch />
                </div>

                <h3>No matching opportunities found</h3>

                <p>
                  Try a different search term or adjust your filters.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Clear All Filters
                </button>

              </div>
            )}

          <p className="hackathons-disclaimer">
            <strong>Note:</strong> HackMate fetches hackathon listings
            through Brabble. Information such as deadlines, prizes, fees,
            eligibility, and registration availability is controlled by
            event organizers. Verify details on the official event website
            before registering.
          </p>

        </section>

        {/* Call to Action */}
        <section className="hackathons-cta">

          <div className="hackathons-cta-content">

            <span className="hackathons-eyebrow">
              EVERY GREAT PROJECT STARTS SOMEWHERE
            </span>

            <h2>
              Have an idea?
              <br />
              <span>Find your team on HackMate.</span>
            </h2>

            <p>
              Create your developer profile and connect with people who
              share your passion for building something new.
            </p>

            <Link
              to="/register"
              className="hackathons-primary-btn"
            >
              Get Started <FaUsers />
            </Link>

          </div>

        </section>

      </main>

      <Footer />
    </>
  );
}

export default Hackathons;