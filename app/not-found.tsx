import Link from 'next/link';
import Logo from '@/components/Logo';
export default function NotFound() {
  return <main className="page plain"><Link className="brand" href="/" aria-label="Tondello, home"><Logo /></Link><h1>Nothing on this plate.</h1><p>That page or order does not exist. Demo orders are removed after 30 days.</p><Link className="btn" href="/">Back to the pizza</Link></main>;
}
