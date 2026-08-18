import { CatalogSkeleton } from '@/components/catalog/skeletons';
import { SiteHeader } from '@/components/layout/site-header';

export default function Loading() {
  return (
    <>
      <SiteHeader />
      <div className="container mx-auto px-4 py-14">
        <CatalogSkeleton />
      </div>
    </>
  );
}
