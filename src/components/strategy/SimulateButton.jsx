import { Link } from 'react-router-dom'

export default function SimulateButton({ type, id, label = 'Simulate' }) {
  const params = new URLSearchParams({ type })
  if (id) params.set('id', id)

  return (
    <Link
      to={`/strategy?${params.toString()}`}
      className="rs-btn text-[9px] py-1 px-2 inline-flex items-center gap-1 no-underline"
    >
      {label}
    </Link>
  )
}
