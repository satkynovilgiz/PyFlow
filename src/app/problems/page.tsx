import type { Metadata } from 'next';
import { ProblemList } from '../../views/ProblemList';

export const metadata: Metadata = { title: 'Problems' };
export default function Page() { return <ProblemList />; }
