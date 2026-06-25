import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="not-found">
      <span className="not-found-code">404</span>
      <p className="not-found-msg">Página no encontrada</p>
      <Link to="/" className="back-btn">← Volver al inicio</Link>
    </div>
  )
}
