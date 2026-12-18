'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { collapseProject } from './projectViewTransition';

export default function ProjectBackLink({ projectHref }) {
  const router = useRouter();
  return <Link href="/#experiments" onClick={event => collapseProject(event, projectHref, router.push)}>← All projects</Link>;
}
