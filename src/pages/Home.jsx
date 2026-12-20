import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import InstallApp from '../components/InstallApp';
import Hero from '../components/Hero';
import StatsBar from '../components/StatsBar';
import CategoriesGrid from '../components/CategoriesGrid';
import ProfessionalsDirectory from '../components/ProfessionalsDirectory';
import HowItWorks from '../components/HowItWorks';
import CTA from '../components/CTA';

export default function Home() {
  const [heroSearch, setHeroSearch] = useState('');
  const [heroCategory, setHeroCategory] = useState('');
  const [nonce, setNonce] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const dirRef = useRef(null);
  const location = useLocation();

  // Klikimi te logoja: pastro kërkimin dhe filtrat.
  useEffect(() => {
    if (location.state?.reset) {
      setHeroSearch(''); setHeroCategory(''); setResetKey((k) => k + 1);
    }
  }, [location.state?.reset]);

  const goToDirectory = () => {
    setTimeout(() => dirRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 90);
  };

  const onSearch = (q) => { setHeroSearch(q); setHeroCategory(''); setNonce((n) => n + 1); goToDirectory(); };
  const onPickCategory = (name) => { setHeroCategory(name); setHeroSearch(''); setNonce((n) => n + 1); goToDirectory(); };

  return (
    <>
      <Hero onSearch={onSearch} resetKey={resetKey} />
      <StatsBar />
      <InstallApp />
      <CategoriesGrid onPick={onPickCategory} />
      <div ref={dirRef}>
        <ProfessionalsDirectory externalSearch={heroSearch} externalCategory={heroCategory} nonce={nonce} resetKey={resetKey} />
      </div>
      <HowItWorks />
      <CTA />
    </>
  );
}
