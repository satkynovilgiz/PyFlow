import type { Metadata } from 'next';
import { LearnPage } from '../../views/LearnPage';

export const metadata: Metadata = { title: 'Learn' };
export default function Page() { return <LearnPage />; }
