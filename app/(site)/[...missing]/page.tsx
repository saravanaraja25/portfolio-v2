import { notFound } from 'next/navigation';

// Unknown URLs land here so the 404 page keeps the site's header and footer.
export default function Missing() {
  notFound();
}
