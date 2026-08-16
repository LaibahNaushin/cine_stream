import { useEffect, useRef, useState } from "react";
import { Link, Route, Routes, useNavigate, useParams } from "react-router-dom";
import "./App.css";

const API_KEY = import.meta.env.VITE_TMDB_KEY;
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/original";

const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY;
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent";

/* =========================================
   NAVBAR
========================================= */

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        Cine-Stream
      </Link>

      <div className="nav-links">
        <Link to="/" className="nav-link">
          Home
        </Link>

        <Link to="/favorites" className="nav-link favorite-nav">
          ♥ My Favorites
        </Link>
      </div>
    </nav>
  );
}

/* =========================================
   MOVIE CARD
========================================= */

function MovieCard({ movie, isFavorite, onFavorite }) {
  const navigate = useNavigate();

  const openDetails = () => {
    navigate(`/movie/${movie.id}`);
  };

  return (
    <article className="movie-card">
      <div className="movie-poster-wrapper">
        {movie.poster_path ? (
          <img
            src={`${IMAGE_BASE_URL}${movie.poster_path}`}
            alt={movie.title}
            loading="lazy"
          />
        ) : (
          <div className="poster-placeholder">
            <span>No Poster</span>
          </div>
        )}

        <div className="movie-overlay">
          <button
            type="button"
            className="view-details-button"
            onClick={openDetails}
          >
            View Details
          </button>
        </div>

        <button
          type="button"
          className={`favorite-button ${
            isFavorite ? "active" : ""
          }`}
          onClick={(event) => {
            event.stopPropagation();
            onFavorite(movie);
          }}
        >
          {isFavorite ? "♥" : "♡"}
        </button>
      </div>

      <div className="movie-info">
        <h3>{movie.title}</h3>

        <div className="movie-meta">
          <span>
            {movie.release_date
              ? movie.release_date.slice(0, 4)
              : "N/A"}
          </span>

          <span>
            ★ {Number(movie.vote_average || 0).toFixed(1)}
          </span>
        </div>
      </div>
    </article>
  );
}

/* =========================================
   MOVIE DETAILS PAGE
========================================= */

function MovieDetails({ favorites, toggleFavorite }) {
  const { id } = useParams();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=en-US`
        );

        if (!response.ok) {
          throw new Error(
            `Movie request failed: ${response.status}`
          );
        }

        const data = await response.json();
        setMovie(data);
      } catch (err) {
        console.error("Failed to fetch movie details:", err);
        setError("Unable to load movie details.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="details-page">
        <Navbar />
        <p className="status">Loading movie details...</p>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="details-page">
        <Navbar />

        <div className="details-error">
          <h2>{error || "Movie not found."}</h2>

          <button
            type="button"
            className="back-home"
            onClick={() => navigate("/")}
          >
            ← Back to Movies
          </button>
        </div>
      </div>
    );
  }

  const isFavorite = favorites.some(
    (item) => item.id === movie.id
  );

  return (
    <div className="details-page">
      <Navbar />

      <section
        className="movie-details-hero"
        style={
          movie.backdrop_path
            ? {
                backgroundImage: `linear-gradient(
                  90deg,
                  rgba(8,8,12,0.98) 0%,
                  rgba(8,8,12,0.82) 45%,
                  rgba(8,8,12,0.35) 100%
                ), url(${BACKDROP_BASE_URL}${movie.backdrop_path})`,
              }
            : undefined
        }
      >
        <div className="movie-details-content">
          <button
            type="button"
            className="details-back-button"
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>

          <div className="movie-details-layout">
            <div className="details-poster">
              {movie.poster_path ? (
                <img
                  src={`${IMAGE_BASE_URL}${movie.poster_path}`}
                  alt={movie.title}
                />
              ) : (
                <div className="poster-placeholder">
                  No Poster
                </div>
              )}
            </div>

            <div className="details-info">
              <span className="details-label">
                MOVIE DETAILS
              </span>

              <h1>{movie.title}</h1>

              {movie.tagline && (
                <p className="details-tagline">
                  {movie.tagline}
                </p>
              )}

              <div className="details-meta">
                <span>
                  ★ {Number(movie.vote_average || 0).toFixed(1)}
                </span>

                <span>
                  {movie.release_date
                    ? movie.release_date.slice(0, 4)
                    : "N/A"}
                </span>

                {movie.runtime > 0 && (
                  <span>{movie.runtime} min</span>
                )}
              </div>

              {movie.genres?.length > 0 && (
                <div className="genre-list">
                  {movie.genres.map((genre) => (
                    <span key={genre.id}>{genre.name}</span>
                  ))}
                </div>
              )}

              <p className="details-overview">
                {movie.overview ||
                  "No description available for this movie."}
              </p>

              <div className="details-actions">
                <button
                  type="button"
                  className="details-favorite-button"
                  onClick={() => toggleFavorite(movie)}
                >
                  {isFavorite
                    ? "♥ Remove Favorite"
                    : "♡ Add to Favorites"}
                </button>

                <button
                  type="button"
                  className="trailer-button"
                  onClick={() =>
                    window.open(
                      `https://www.youtube.com/results?search_query=${encodeURIComponent(
                        `${movie.title} official trailer`
                      )}`,
                      "_blank"
                    )
                  }
                >
                  ▶ Watch Trailer
                </button>
              </div>

              <div className="details-extra">
                <div>
                  <span>Release Date</span>
                  <strong>
                    {movie.release_date || "N/A"}
                  </strong>
                </div>

                <div>
                  <span>Language</span>
                  <strong>
                    {movie.original_language
                      ? movie.original_language.toUpperCase()
                      : "N/A"}
                  </strong>
                </div>

                <div>
                  <span>Popularity</span>
                  <strong>
                    {Number(movie.popularity || 0).toFixed(0)}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
/* =========================================
   HOME PAGE
========================================= */

function Home({
  movies,
  search,
  setSearch,
  loading,
  hasMore,
  observerRef,
  favorites,
  toggleFavorite,
}) {
  const [mood, setMood] = useState("");
  const [moodLoading, setMoodLoading] = useState(false);
  const [moodError, setMoodError] = useState("");

  const handleMoodSubmit = async (event) => {
    event.preventDefault();

    if (!mood.trim()) return;

    try {
      setMoodLoading(true);
      setMoodError("");

      const response = await fetch(
        `${GEMINI_URL}?key=${GEMINI_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Suggest ONE movie based on this mood: ${mood}. Return ONLY the movie title as plain text. Do not include quotes, explanation, numbering, or extra text.`,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Gemini request failed: ${response.status}`
        );
      }

      const data = await response.json();

      const movieTitle =
        data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

      if (!movieTitle) {
        throw new Error("No movie title returned");
      }

      console.log("AI Suggested Movie:", movieTitle);

      setSearch(movieTitle);
    } catch (error) {
      console.error("Mood Matcher Error:", error);
      setMoodError("Unable to find a movie right now.");
    } finally {
      setMoodLoading(false);
    }
  };

  return (
    <>
      <header className="header">
        <Navbar />

        <div className="hero-content">
          <span className="hero-label">
            YOUR PERSONAL MOVIE UNIVERSE
          </span>

          <h1>
            Discover your
            <br />
            next favorite movie.
          </h1>

          <p>
            Explore popular movies, search your favorites,
            and let AI match something to your mood.
          </p>

          <div className="hero-search-wrapper">
            <span className="search-icon">⌕</span>

            <input
              type="search"
              className="search-input"
              placeholder="Search for a movie..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <div className="hero-stats">
            <div>
              <strong>500+</strong>
              <span>Movies to explore</span>
            </div>

            <div>
              <strong>AI</strong>
              <span>Mood recommendations</span>
            </div>

            <div>
              <strong>∞</strong>
              <span>Discoveries</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="mood-matcher">
          <div className="mood-content">
            <div className="mood-heading">
              <span className="mood-icon">✦</span>

              <div>
                <span className="mood-label">
                  AI MOVIE MATCHER
                </span>

                <h2>
                  Tell us your mood.
                  <br />
                  We'll find the movie.
                </h2>
              </div>
            </div>

            <p>
              Describe what you feel like watching and our AI
              will suggest a movie for you.
            </p>

            <form
              onSubmit={handleMoodSubmit}
              className="mood-form"
            >
              <input
                type="text"
                value={mood}
                onChange={(event) =>
                  setMood(event.target.value)
                }
                placeholder="e.g. I feel sad but want an action movie"
                className="mood-input"
              />

              <button
                type="submit"
                className="mood-button"
                disabled={moodLoading}
              >
                {moodLoading
                  ? "Finding..."
                  : "Find My Movie →"}
              </button>
            </form>

            {moodError && (
              <p className="mood-error">{moodError}</p>
            )}
          </div>
        </section>

        <div className="section-heading">
          <div>
            <span className="section-label">
              EXPLORE
            </span>

            <h2>
              {search
                ? `Search results for "${search}"`
                : "Popular Movies"}
            </h2>
          </div>

          {!search && (
            <span className="movie-count">
              Updated regularly
            </span>
          )}
        </div>

        {movies.length === 0 && loading ? (
          <p className="status">Loading movies...</p>
        ) : movies.length === 0 ? (
          <div className="empty-favorites">
            <h2>No Movies Found</h2>
            <p>
              Try searching for another movie.
            </p>
          </div>
        ) : (
          <>
            <div className="movie-grid">
              {movies.map((movie) => (
                <MovieCard
                  key={`${movie.id}-${movie.release_date || movie.title}`}
                  movie={movie}
                  isFavorite={favorites.some(
                    (item) => item.id === movie.id
                  )}
                  onFavorite={toggleFavorite}
                />
              ))}
            </div>

            <div
              ref={observerRef}
              className="scroll-trigger"
            >
              {loading && (
                <p>Loading more movies...</p>
              )}

              {!hasMore && (
                <p>You've reached the end.</p>
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
}

/* =========================================
   FAVORITES PAGE
========================================= */

function Favorites({
  favorites,
  toggleFavorite,
}) {
  return (
    <>
      <header className="header favorites-header">
        <Navbar />

        <div className="hero-content">
          <span className="hero-label">
            YOUR COLLECTION
          </span>

          <h1>My Favorites.</h1>

          <p>
            Movies you've saved for your next watch.
          </p>
        </div>
      </header>

      <main className="container">
        {favorites.length === 0 ? (
          <div className="empty-favorites">
            <div className="empty-heart">♡</div>

            <h2>No Favorites Yet</h2>

            <p>
              Start exploring and save movies you want
              to watch later.
            </p>

            <Link
              to="/"
              className="back-home"
            >
              ← Browse Movies
            </Link>
          </div>
        ) : (
          <>
            <div className="section-heading">
              <div>
                <span className="section-label">
                  SAVED COLLECTION
                </span>

                <h2>
                  My Favorite Movies
                </h2>
              </div>

              <span className="movie-count">
                {favorites.length} saved
              </span>
            </div>

            <div className="movie-grid">
              {favorites.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  isFavorite={true}
                  onFavorite={toggleFavorite}
                />
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}
/* =========================================
   MAIN APP
========================================= */

function App() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const [favorites, setFavorites] = useState(() => {
    try {
      const savedFavorites = localStorage.getItem(
        "cineStreamFavorites"
      );

      return savedFavorites
        ? JSON.parse(savedFavorites)
        : [];
    } catch {
      return [];
    }
  });

  const observerRef = useRef(null);

  /* =========================================
     FAVORITES PERSISTENCE
  ========================================= */

  useEffect(() => {
    localStorage.setItem(
      "cineStreamFavorites",
      JSON.stringify(favorites)
    );
  }, [favorites]);

  const toggleFavorite = (movie) => {
    setFavorites((previousFavorites) => {
      const alreadyFavorite =
        previousFavorites.some(
          (item) => item.id === movie.id
        );

      if (alreadyFavorite) {
        return previousFavorites.filter(
          (item) => item.id !== movie.id
        );
      }

      return [...previousFavorites, movie];
    });
  };

  /* =========================================
     RESET PAGINATION WHEN SEARCH CHANGES
  ========================================= */

  useEffect(() => {
    setMovies([]);
    setPage(1);
    setHasMore(true);
  }, [search]);

  /* =========================================
     TMDB FETCH + 500ms DEBOUNCE
  ========================================= */

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);

        const endpoint = search.trim()
          ? `${BASE_URL}/search/movie?api_key=${API_KEY}&language=en-US&query=${encodeURIComponent(
              search.trim()
            )}&page=${page}`
          : `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=${page}`;

        const response = await fetch(endpoint);

        if (!response.ok) {
          throw new Error(
            `API request failed: ${response.status}`
          );
        }

        const data = await response.json();
        const newMovies = data.results || [];

        if (page === 1) {
          setMovies(newMovies);
        } else {
          setMovies((previousMovies) => [
            ...previousMovies,
            ...newMovies,
          ]);
        }

        setHasMore(
          page < (data.total_pages || 1)
        );
      } catch (error) {
        console.error(
          "Failed to fetch movies:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(() => {
      fetchMovies();
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [search, page]);

  /* =========================================
     INFINITE SCROLL
  ========================================= */

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          !loading &&
          hasMore
        ) {
          setPage(
            (previousPage) =>
              previousPage + 1
          );
        }
      },
      {
        threshold: 0.1,
      }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [loading, hasMore]);

  /* =========================================
     ROUTES
  ========================================= */

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Home
            movies={movies}
            search={search}
            setSearch={setSearch}
            loading={loading}
            hasMore={hasMore}
            observerRef={observerRef}
            favorites={favorites}
            toggleFavorite={toggleFavorite}
          />
        }
      />

      <Route
        path="/favorites"
        element={
          <Favorites
            favorites={favorites}
            toggleFavorite={toggleFavorite}
          />
        }
      />

      <Route
        path="/movie/:id"
        element={
          <MovieDetails
            favorites={favorites}
            toggleFavorite={toggleFavorite}
          />
        }
      />
    </Routes>
  );
}

export default App;