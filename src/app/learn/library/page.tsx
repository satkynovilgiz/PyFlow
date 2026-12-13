import type { Metadata } from 'next';
import '../../../styles/library.css';
import '../../../styles/walkthrough.css';
import '../../../styles/notebook.css';
import '../../../styles/exercises.css';
import Library from '../../../learn/Library';

export const metadata: Metadata = { title: 'Lessons' };
export default function LibraryPage() { return <Library />; }
