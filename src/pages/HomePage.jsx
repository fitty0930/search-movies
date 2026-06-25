import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

const API_KEY = '59d979a3'
const API_URL = 'https://www.omdbapi.com/'

const POPULAR_IDS = [
  'tt0111161', // The Shawshank Redemption
  'tt0068646', // The Godfather
  'tt0468569', // The Dark Knight
  'tt0110912', // Pulp Fiction
  'tt0109830', // Forrest Gump
  'tt1375666', // Inception
  'tt0133093', // The Matrix
  'tt0816692', // Interstellar
  'tt0137523', // Fight Club
  'tt0099685', // Goodfellas
  'tt6064120', // soy german
  'tt3398268', // el recuerdo de marnie
]

function usePopularMovies() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all(
      POPULAR_IDS.map(id =>
        fetch(`${API_URL}?i=${id}&apikey=${API_KEY}`).then(r => r.json())
      )
    )
      .then(results => setMovies(results.filter(m => m.Response === 'True')))
      .finally(() => setLoading(false))
  }, [])

  return { movies, loading }
}

function useMovieSearch(query) {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!query) {
      setMovies([])
      setError(null)
      return
    }

    const controller = new AbortController()

    async function search() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(
          `${API_URL}?s=${encodeURIComponent(query)}&apikey=${API_KEY}`,
          { signal: controller.signal }
        )
        const data = await res.json()
        if (data.Response === 'True') {
          setMovies(data.Search)
        } else {
          setMovies([])
          setError(data.Error)
        }
      } catch (err) {
        if (err.name !== 'AbortError') setError('Error al buscar películas')
      } finally {
        setLoading(false)
      }
    }

    search()
    return () => controller.abort()
  }, [query])

  return { movies, loading, error }
}

function MovieCard({ movie }) {
  return (
    <Link to={`/movie/${movie.imdbID}`} className="movie-card">
      <div className="movie-poster">
        {movie.Poster && movie.Poster !== 'N/A' ? (
          <img src={movie.Poster} alt={movie.Title} loading="lazy" />
        ) : (
          <div className="no-poster">Sin imagen</div>
        )}
        {movie.imdbRating && movie.imdbRating !== 'N/A' && (
          <span className="card-rating">⭐ {movie.imdbRating}</span>
        )}
      </div>
      <div className="movie-card-info">
        <h3 title={movie.Title}>{movie.Title}</h3>
        <div className="movie-card-meta">
          <span>{movie.Year}</span>
          <span className="movie-type">{movie.Type}</span>
        </div>
      </div>
    </Link>
  )
}

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [input, setInput] = useState(searchParams.get('q') || '')

  const { movies: popularMovies, loading: loadingPopular } = usePopularMovies()

  // Debounce: actualiza la URL 500ms después de que el usuario deja de escribir
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchParams(input.trim() ? { q: input.trim() } : {}, { replace: true })
    }, 500)
    return () => clearTimeout(timer)
  }, [input])

  const query = searchParams.get('q') || ''
  const { movies: searchResults, loading: loadingSearch, error } = useMovieSearch(query)

  const isSearching = query.length > 0

  return (
    <>
      <header className="app-header">
        <Link to="/" onClick={() => setInput('')} className="app-logo">
          <h1>🎬 Search Movies</h1>
        </Link>
        <div className="search-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Buscar películas, series..."
            value={input}
            onChange={e => setInput(e.target.value)}
            autoFocus
          />
          {input && (
            <button className="clear-btn" onClick={() => setInput('')}>✕</button>
          )}
        </div>
      </header>

      <main className="app-main">
        {!isSearching && (
          <>
            <h2 className="section-title">Películas populares</h2>
            {loadingPopular ? (
              <div className="status">
                <div className="spinner" />
                Cargando películas...
              </div>
            ) : (
              <div className="movies-grid">
                {popularMovies.map(movie => (
                  <MovieCard key={movie.imdbID} movie={movie} />
                ))}
              </div>
            )}
          </>
        )}

        {isSearching && (
          <>
            <h2 className="section-title">
              {loadingSearch
                ? 'Buscando...'
                : error
                  ? 'Sin resultados'
                  : `Resultados para "${query}"`}
            </h2>
            {loadingSearch && <div className="status"><div className="spinner" /></div>}
            {!loadingSearch && error && <div className="status error">{error}</div>}
            {!loadingSearch && !error && (
              <div className="movies-grid">
                {searchResults.map(movie => (
                  <MovieCard key={movie.imdbID} movie={movie} />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </>
  )
}
