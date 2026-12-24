'use client';
import { useParams } from 'next/navigation';
import ServiceLandingPage from '../../components/ServiceLandingPage';

export default function DynamicServicePage() {
  const params = useParams();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;
  return <ServiceLandingPage slug={slug} />;
}
