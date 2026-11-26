import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  Check,
  Clapperboard,
  Compass,
  Film,
  Home,
  Info,
  LoaderCircle,
  Play,
  Search,
  Star,
  X,
} from "lucide-react";
import {
  fetchMovieDetails,
  fetchPopularMovies,
  fetchTrendingMovies,
  posterUrl,
  searchMovies,
} from "./movieApi";
import type { Movie, MovieDetails, Section } from "./types";

const FAVORITES_KEY = "movieflix-watchlist";

function readWatchlist(): Movie[] {
  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    return stored ? (JSON.parse(stored) as Movie[]) : [];
  } catch {
    return [];
  }
}

function yearOf(movie: Movie) {
  return movie.release_date?.slice(0, 4) || "—";
}

function App() {
  const [section, setSection] = useState<Section>("home");
  const [popular, setPopular] = useState<Movie[]>([]);
  const [trending, setTrending] = useState<Movie[]>([]);
  const [watchlist, setWatchlist] = useState<Movie[]>(readWatchlist);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Movie[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMovie, setSelectedMovie] = useState<MovieDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([fetchPopularMovies(), fetchTrendingMovies()])
      .then(([popularMovies, trendingMovies]) => {
        if (!active) return;
        setPopular(popularMovies);
        setTrending(trendingMovies);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load movies.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setResults([]);
      setIsSearching(false);
      setError("");
      return;
    }

    let active = true;
    setIsSearching(true);
    const timer = window.setTimeout(() => {
      searchMovies(trimmedQuery)
        .then((movies) => {
          if (active) {
            setResults(movies);
            setError("");
          }
        })
        .catch((cause: unknown) => {
          if (active) {
            setResults([]);
            setError(cause instanceof Error ? cause.message : "Search failed.");
          }
        })
        .finally(() => {
          if (active) setIsSearching(false);
        });
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(watchlist));
  }, [watchlist]);

  const isSearchingQuery = query.trim().length > 0;
  const visibleMovies = useMemo(() => {
    if (section === "watchlist") return watchlist;
    if (isSearchingQuery) return results;
    return section === "home" ? popular : trending;
  }, [isSearchingQuery, popular, results, section, trending, watchlist]);

  const featuredMovie = trending[0] ?? popular[0];
  const isSaved = (id: number) => watchlist.some((movie) => movie.id === id);

  function toggleWatchlist(movie: Movie) {
    setWatchlist((current) =>
      current.some((saved) => saved.id === movie.id)
        ? current.filter((saved) => saved.id !== movie.id)
        : [movie, ...current],
    );
  }

  async function openDetails(movie: Movie) {
    setSelectedMovie(null);
    setDetailsError("");
    setDetailsLoading(true);
    try {
      setSelectedMovie(await fetchMovieDetails(movie.id));
    } catch (cause) {
      setDetailsError(
        cause instanceof Error ? cause.message : "Could not load movie details.",
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  const heading = isSearchingQuery
    ? `Results for “${query.trim()}”`
    : section === "home"
      ? "Popular right now"
      : section === "discover"
        ? "Trending this week"
        : "Your watchlist";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#home"
          onClick={(event) => {
            event.preventDefault();
            setSection("home");
            setQuery("");
          }}
        >
          <span className="brand-mark"><Film size={21} strokeWidth={2.5} /></span>
          <span>movie<span className="brand-accent">flix</span></span>
        </a>

        <div className="sidebar-label">MENU</div>
        <nav className="main-nav" aria-label="Main navigation">
          <NavButton
            active={section === "home"}
            icon={<Home size={18} />}
            label="Home"
            onClick={() => {
              setSection("home");
              setQuery("");
            }}
          />
          <NavButton
            active={section === "discover"}
            icon={<Compass size={18} />}
            label="Discover"
            onClick={() => {
              setSection("discover");
              setQuery("");
            }}
          />
          <NavButton
            active={section === "watchlist"}
            icon={<Bookmark size={18} />}
            label="My watchlist"
            count={watchlist.length}
            onClick={() => {
              setSection("watchlist");
              setQuery("");
            }}
          />
        </nav>

        <div className="sidebar-footer">
          <span className="footer-orb"><Clapperboard size={17} /></span>
          <p>Find your next<br />favorite story.</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark"><Film size={19} strokeWidth={2.5} /></span>
            <span>movie<span className="brand-accent">flix</span></span>
          </div>
          <label className="search-box">
            <Search size={18} aria-hidden="true" />
            <input
              aria-label="Search movies"
              onChange={(event) => {
                setSection("discover");
                setQuery(event.target.value);
              }}
              placeholder="Search movies..."
              value={query}
            />
            {query && (
              <button
                aria-label="Clear search"
                className="clear-search"
                onClick={() => setQuery("")}
                type="button"
              >
                <X size={16} />
              </button>
            )}
          </label>
          <div className="topbar-note"><span className="status-dot" /> Your movie night starts here</div>
        </header>

        <div className="page-content">
          {!isSearchingQuery && section === "home" && featuredMovie && (
            <section
              className="hero"
              style={{
                backgroundImage: `linear-gradient(90deg, rgba(17,17,20,.96) 1%, rgba(17,17,20,.78) 44%, rgba(17,17,20,.12) 100%), linear-gradient(0deg, #111114 0%, transparent 36%), url("${posterUrl(featuredMovie.backdrop_path, "original") ?? posterUrl(featuredMovie.poster_path, "original")}")`,
              }}
            >
              <div className="hero-copy">
                <div className="eyebrow"><span className="eyebrow-line" /> THIS WEEK&apos;S PICK</div>
                <h1>{featuredMovie.title}</h1>
                <div className="hero-meta">
                  <span className="rating"><Star size={15} fill="currentColor" /> {featuredMovie.vote_average.toFixed(1)}</span>
                  <span>{yearOf(featuredMovie)}</span>
                  <span className="meta-pill">TRENDING</span>
                </div>
                <p>{featuredMovie.overview || "A story worth staying in for."}</p>
                <div className="hero-actions">
                  <button className="button button-primary" onClick={() => void openDetails(featuredMovie)}>
                    <Info size={17} /> More details
                  </button>
                  <button
                    className={`button button-quiet${isSaved(featuredMovie.id) ? " is-saved" : ""}`}
                    onClick={() => toggleWatchlist(featuredMovie)}
                  >
                    {isSaved(featuredMovie.id) ? <Check size={17} /> : <Bookmark size={17} />}
                    {isSaved(featuredMovie.id) ? "In watchlist" : "Add to watchlist"}
                  </button>
                </div>
              </div>
              <span className="hero-index">01 <span>/ 01</span></span>
            </section>
          )}

          <section className="movie-section">
            <div className="section-heading">
              <div>
                <div className="section-kicker">
                  {section === "watchlist" ? "SAVED FOR LATER" : "CURATED FOR YOU"}
                </div>
                <h2>{heading}</h2>
              </div>
              {!isSearchingQuery && section !== "watchlist" && (
                <button
                  className="text-button"
                  onClick={() => setSection(section === "home" ? "discover" : "home")}
                >
                  {section === "home" ? "Explore trending" : "View popular"}
                  <span aria-hidden="true">↗</span>
                </button>
              )}
            </div>

            {error ? (
              <div className="notice notice-error">
                <Info size={19} />
                <div><strong>Unable to load movies</strong><p>{error}</p></div>
              </div>
            ) : isLoading || isSearching ? (
              <div className="loading-state"><LoaderCircle className="spinner" size={25} /> Finding something good...</div>
            ) : visibleMovies.length ? (
              <div className="movie-grid">
                {visibleMovies.map((movie, index) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    number={index + 1}
                    saved={isSaved(movie.id)}
                    onOpen={() => void openDetails(movie)}
                    onToggleSave={() => toggleWatchlist(movie)}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-icon"><Film size={23} /></span>
                <h3>{isSearchingQuery ? "No movies found" : "Nothing here just yet"}</h3>
                <p>
                  {isSearchingQuery
                    ? "Try another title or check the spelling."
                    : section === "watchlist"
                      ? "Save a movie and it will be waiting here."
                      : "Check back soon for more movies."}
                </p>
              </div>
            )}
          </section>

          <footer className="page-footer">
            <span>Made for movie lovers.</span>
            <span>Movie information powered by TMDB</span>
          </footer>
        </div>
      </main>

      {(detailsLoading || selectedMovie || detailsError) && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            setSelectedMovie(null);
            setDetailsError("");
          }
        }}>
          <section aria-label="Movie details" aria-modal="true" className="details-modal" role="dialog">
            <button
              aria-label="Close movie details"
              className="modal-close"
              onClick={() => {
                setSelectedMovie(null);
                setDetailsError("");
              }}
            >
              <X size={19} />
            </button>
            {detailsLoading ? (
              <div className="loading-state modal-loading"><LoaderCircle className="spinner" size={25} /> Loading details...</div>
            ) : detailsError ? (
              <div className="notice notice-error"><Info size={19} /><p>{detailsError}</p></div>
            ) : selectedMovie ? (
              <div
                className="details-content"
                style={{
                  backgroundImage: `linear-gradient(0deg, #18181c 8%, rgba(24,24,28,.84) 48%, rgba(24,24,28,.15) 100%), url("${posterUrl(selectedMovie.backdrop_path, "original") ?? posterUrl(selectedMovie.poster_path, "original")}")`,
                }}
              >
                <div className="details-copy">
                  <span className="section-kicker">MOVIE DETAILS</span>
                  <h2>{selectedMovie.title}</h2>
                  {selectedMovie.tagline && <p className="tagline">{selectedMovie.tagline}</p>}
                  <div className="hero-meta">
                    <span className="rating"><Star size={15} fill="currentColor" /> {selectedMovie.vote_average.toFixed(1)}</span>
                    <span>{yearOf(selectedMovie)}</span>
                    {selectedMovie.runtime ? <span>{selectedMovie.runtime} min</span> : null}
                  </div>
                  <p className="details-overview">{selectedMovie.overview || "No overview is available."}</p>
                  {selectedMovie.genres.length > 0 && (
                    <div className="genre-list">{selectedMovie.genres.map((genre) => <span key={genre.id}>{genre.name}</span>)}</div>
                  )}
                  <button
                    className={`button ${isSaved(selectedMovie.id) ? "button-quiet is-saved" : "button-primary"}`}
                    onClick={() => toggleWatchlist(selectedMovie)}
                  >
                    {isSaved(selectedMovie.id) ? <Check size={17} /> : <Bookmark size={17} />}
                    {isSaved(selectedMovie.id) ? "In watchlist" : "Add to watchlist"}
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}

interface NavButtonProps {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  count?: number;
  onClick: () => void;
}

function NavButton({ active, icon, label, count, onClick }: NavButtonProps) {
  return (
    <button className={`nav-button${active ? " active" : ""}`} onClick={onClick}>
      {icon}<span>{label}</span>{count ? <span className="nav-count">{count}</span> : null}
    </button>
  );
}

interface MovieCardProps {
  movie: Movie;
  number: number;
  saved: boolean;
  onOpen: () => void;
  onToggleSave: () => void;
}

function MovieCard({ movie, number, saved, onOpen, onToggleSave }: MovieCardProps) {
  const image = posterUrl(movie.poster_path);
  return (
    <article className="movie-card">
      <button aria-label={`View ${movie.title} details`} className="poster-button" onClick={onOpen}>
        <div className="poster-wrap">
          {image ? (
            <img alt={`${movie.title} poster`} className="poster-image" loading="lazy" src={image} />
          ) : (
            <div className="poster-placeholder"><Film size={31} /><span>No poster</span></div>
          )}
          <span className="poster-number">{String(number).padStart(2, "0")}</span>
          <span className="poster-rating"><Star size={12} fill="currentColor" /> {movie.vote_average.toFixed(1)}</span>
          <span className="poster-overlay"><Play size={18} fill="currentColor" /> View details</span>
        </div>
      </button>
      <div className="card-info">
        <button className="movie-title" onClick={onOpen}>{movie.title}</button>
        <div className="card-meta">
          <span>{yearOf(movie)}</span>
          <button
            aria-label={saved ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
            className={`save-button${saved ? " saved" : ""}`}
            onClick={onToggleSave}
            title={saved ? "Remove from watchlist" : "Add to watchlist"}
          >
            {saved ? <Check size={15} /> : <Bookmark size={15} />}
          </button>
        </div>
      </div>
    </article>
  );
}

export default App;
