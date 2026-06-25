import { useState, useEffect } from 'react'
import './App.css'

const API_KEY = '59d979a3'
const API_URL = 'https://www.omdbapi.com/'

function useMovieSearch(query) {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!query.trim()) {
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

async function getMovieDetail(imdbID) {
  const res = await fetch(`${API_URL}?i=${imdbID}&apikey=${API_KEY}`)
  return res.json()
}

function MovieCard({ movie, onClick }) {
  return (
    <article className="movie-card" onClick={() => onClick(movie.imdbID)}>
      <div className="movie-poster">
        {movie.Poster !== 'N/A' ? (
          <img src={movie.Poster} alt={movie.Title} loading="lazy" />
        ) : (
          <div className="no-poster">Sin imagen</div>
        )}
      </div>
      <div className="movie-card-info">
        <h3 title={movie.Title}>{movie.Title}</h3>
        <div className="movie-card-meta">
          <span>{movie.Year}</span>
          <span className="movie-type">{movie.Type}</span>
        </div>
      </div>
    </article>
  )
}

function MovieDetail({ movie, onClose }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Cerrar">✕</button>
        <div className="detail-layout">
          <div className="detail-poster">
            {movie.Poster !== 'N/A' ? (
              <img src={movie.Poster} alt={movie.Title} />
            ) : (
              <div className="no-poster large">Sin imagen</div>
            )}
          </div>
          <div className="detail-info">
            <h2>{movie.Title}</h2>
            <div className="detail-meta">
              {movie.Year && <span>{movie.Year}</span>}
              {movie.Rated && movie.Rated !== 'N/A' && <span>{movie.Rated}</span>}
              {movie.Runtime && movie.Runtime !== 'N/A' && <span>{movie.Runtime}</span>}
            </div>
            {movie.Genre && movie.Genre !== 'N/A' && (
              <div className="detail-genres">
                {movie.Genre.split(', ').map(g => (
                  <span key={g} className="genre-tag">{g}</span>
                ))}
              </div>
            )}
            {movie.imdbRating && movie.imdbRating !== 'N/A' && (
              <div className="rating">⭐ {movie.imdbRating} / 10</div>
            )}
            {movie.Plot && movie.Plot !== 'N/A' && (
              <p className="detail-plot">{movie.Plot}</p>
            )}
            <div className="detail-credits">
              {movie.Director && movie.Director !== 'N/A' && (
                <p><strong>Director:</strong> {movie.Director}</p>
              )}
              {movie.Actors && movie.Actors !== 'N/A' && (
                <p><strong>Reparto:</strong> {movie.Actors}</p>
              )}
              {movie.Country && movie.Country !== 'N/A' && (
                <p><strong>País:</strong> {movie.Country}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setQuery(input), 500)
    return () => clearTimeout(timer)
  }, [input])

  const { movies, loading, error } = useMovieSearch(query)

  async function handleSelectMovie(imdbID) {
    setLoadingDetail(true)
    try {
      const detail = await getMovieDetail(imdbID)
      setSelectedMovie(detail)
    } finally {
      setLoadingDetail(false)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎬 Search Movies</h1>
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
            <button className="clear-btn" onClick={() => setInput('')} aria-label="Limpiar">✕</button>
          )}
        </div>
      </header>

      <main className="app-main">
        {loading && (
          <div className="status">
            <div className="spinner" />
            Buscando...
          </div>
        )}
        {!loading && error && <div className="status error">{error}</div>}
        {!loading && !error && movies.length === 0 && query && (
          <div className="status">Sin resultados para "{query}"</div>
        )}
        {!query && (
          <div className="status hint">Escribí para buscar películas y series</div>
        )}

        <div className="movies-grid">
          {movies.map(movie => (
            <MovieCard key={movie.imdbID} movie={movie} onClick={handleSelectMovie} />
          ))}
        </div>
      </main>

      {loadingDetail && (
        <div className="modal-overlay">
          <div className="spinner large" />
        </div>
      )}

      {selectedMovie && !loadingDetail && (
        <MovieDetail movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
      )}
    </div>
  )
}
