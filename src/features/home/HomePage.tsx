import { Hero } from './Hero';
import { TrustSection } from './TrustSection';
import { FeaturedTools } from './FeaturedTools';
import { TrendingTools } from './TrendingTools';
import { RecentTools } from './RecentTools';
import { Benefits } from './Benefits';
import { PrivacySection } from './PrivacySection';

export function HomePage() {
  return (
    <div className="home-page">
      <Hero />
      <TrustSection />
      <FeaturedTools />
      <TrendingTools />
      <RecentTools />
      <Benefits />
      <PrivacySection />
    </div>
  );
}