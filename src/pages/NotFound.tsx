import { Link } from 'react-router';
import { Page } from '../components/Page';

export function NotFound() {
  return (
    <Page title="Page not found">
      <h1 className="pt-16 text-3xl font-bold">This page does not exist</h1>
      <p className="mt-3"><Link to="/" className="text-call hover:underline">See all lessons</Link></p>
    </Page>
  );
}
