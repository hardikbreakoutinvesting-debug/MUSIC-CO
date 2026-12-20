import type { Metadata } from 'next';
import Link from 'next/link';
import { PHOTO_CREDITS } from '@/lib/photoCredits';

export const metadata: Metadata = { title: 'Photo credits' };

export default function CreditsPage() {
  return (
    <main className="page container">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> <span aria-hidden>/</span> <span aria-current="page">Photo credits</span>
      </nav>
      <header className="plp-head plp-head--plain">
        <div className="plp-head__body">
          <h1 className="plp-head__title">Photo credits</h1>
          <p className="plp-head__text">
            The photos in this demo store are freely licensed stand-ins, cropped and resized, sourced through Openverse and Wikimedia Commons. They are
            not photos of Chirag Music Co. products and will be replaced with the store’s own photography.
          </p>
        </div>
      </header>
      <table className="spec">
        <thead>
          <tr>
            <th scope="col">Photo</th>
            <th scope="col">Author</th>
            <th scope="col">Licence</th>
          </tr>
        </thead>
        <tbody>
          {PHOTO_CREDITS.map((c) => (
            <tr key={c.file}>
              <td>
                <a href={c.source} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>
                  {c.title || c.file}
                </a>
              </td>
              <td>{c.creator}</td>
              <td>{c.license}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
