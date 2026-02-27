import { Link } from 'react-router-dom'
import RSIcon from '../shared/RSIcon'

export default function SimulateButton({ type, id, label = 'Simulate' }) {
  const params = new URLSearchParams({ type })
  if (id) params.set('id', id)

  return (
    <Link
      to={`/strategy?${params.toString()}`}
      className="rs-btn text-[9px] py-1 px-2 inline-flex items-center gap-1 no-underline"
    >
      <RSIcon name="scale" size={10} />
      {label}
    </Link>
  )
}
