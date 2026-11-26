import type { Movie, MovieDetails } from "./types";

const API_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p";
const accessToken = import.meta.env.VITE_TMDB_ACCESS_TOKEN?.trim();

export const posterUrl = (path: string | null, size = "w500") =>
  path ? `${IMAGE_URL}/${size}${path}` : null;

async function request<T>(path: string): Promise<T> {
  if (!accessToken) {
    throw new Error(
      "Add your TMDB read access token to movie-flix-web/.env as VITE_TMDB_ACCESS_TOKEN, then restart the dev server.",
    );
  }

  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`TMDB request failed (${response.status}). Please try again.`);
  }

  return response.json() as Promise<T>;
}

interface MovieResults {
  results: Movie[];
}

export const fetchPopularMovies = () =>
  request<MovieResults>("/movie/popular?language=en-US&page=1").then(
    (data) => data.results,
  );

export const fetchTrendingMovies = () =>
  request<MovieResults>("/trending/movie/week?language=en-US").then(
    (data) => data.results,
  );

export const searchMovies = (query: string) =>
  request<MovieResults>(
    `/search/movie?query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=1`,
  ).then((data) => data.results);

export const fetchMovieDetails = (id: number) =>
  request<MovieDetails>(`/movie/${id}?language=en-US`);
