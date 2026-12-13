import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '../../../styles/library.css';
import '../../../styles/walkthrough.css';
import '../../../styles/exercises.css';
import { walkthroughs } from '../../../../content/walkthroughs';
import { WatchPage } from '../../../learn/WatchPage';

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => walkthroughs.map(({ id }) => ({ id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: walkthroughs.find(item => item.id === id)?.title.en };
}
export default async function LessonPage({ params }: Props) {
  const { id } = await params;
  const walkthrough = walkthroughs.find(item => item.id === id);
  if (!walkthrough) notFound();
  return <WatchPage walkthrough={walkthrough} />;
}
