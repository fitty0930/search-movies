import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'

const API_KEY = '59d979a3'
const API_URL = 'https://www.omdbapi.com/'

export default function MovieDetailPage() {
  const { imdbID } = useParams()
  const [movie, setMovie] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchDetail() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`${API_URL}?i=${imdbID}&apikey=${API_KEY}`)
        const data = await res.json()
        if (data.Response === 'True') {
          setMovie(data)
        } else {
          setError(data.Error)
        }
      } catch {
        setError('Error al cargar la película')
      } finally {
        setLoading(false)
      }
    }

    fetchDetail()
  }, [imdbID])

  if (loading) {
    return (
      <div className="detail-page">
        <div className="status">
          <div className="spinner" />
          Cargando...
        </div>
      </div>
    )
  }

  if (error || !movie) {
    return (
      <div className="detail-page">
        <Link to="/" className="back-btn">← Volver</Link>
        <div className="status error">{error || 'Película no encontrada'}</div>
      </div>
    )
  }

  return (
    <div className="detail-page">
      {movie.Poster && movie.Poster !== 'N/A' && (
        <div
          className="detail-backdrop"
          style={{ backgroundImage: `url(${movie.Poster})` }}
        />
      )}

      <div className="detail-page-inner">
        <Link to="/" className="back-btn">← Volver</Link>

        <div className="detail-card">
          <div className="detail-layout">
            <div className="detail-poster">
              {movie.Poster && movie.Poster !== 'N/A' ? (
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
                <div className="rating">
                  ⭐ {movie.imdbRating} / 10
                  {movie.imdbVotes && movie.imdbVotes !== 'N/A' && (
                    <span className="votes"> ({movie.imdbVotes} votos)</span>
                  )}
                </div>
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
                {movie.Awards && movie.Awards !== 'N/A' && (
                  <p><strong>Premios:</strong> {movie.Awards}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
