import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import InstallApp from '../components/InstallApp';
import Hero from '../components/Hero';
import VoiceSearch from '../components/VoiceSearch';
import StatsBar from '../components/StatsBar';
import ProfileStrip from '../components/ProfileStrip';
import SubscribeBand from '../components/SubscribeBand';
import CategoriesGrid from '../components/CategoriesGrid';
import ProfessionalsDirectory from '../components/ProfessionalsDirectory';
import HowItWorks from '../components/HowItWorks';
import CTA from '../components/CTA';

export default function Home() {
  const [heroSearch, setHeroSearch] = useState('');
  const [heroCategory, setHeroCategory] = useState('');
  const [heroCity, setHeroCity] = useState('');
  const [nonce, setNonce] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const dirRef = useRef(null);
  const location = useLocation();

  // Klikimi te logoja: pastro kërkimin dhe filtrat.
  useEffect(() => {
    if (location.state?.reset) {
      setHeroSearch(''); setHeroCategory(''); setHeroCity(''); setResetKey((k) => k + 1);
    }
  }, [location.state?.reset]);

  const goToDirectory = () => {
    setTimeout(() => dirRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 90);
  };

  const onSearch = (q) => { setHeroSearch(q); setHeroCategory(''); setHeroCity(''); setNonce((n) => n + 1); goToDirectory(); };
  const onPickCategory = (name) => { setHeroCategory(name); setHeroSearch(''); setHeroCity(''); setNonce((n) => n + 1); goToDirectory(); };

  const onVoice = ({ category, city, search }) => { setHeroCategory(category); setHeroCity(city); setHeroSearch(search); setNonce((n) => n + 1); goToDirectory(); };
  const onType = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => document.querySelector('input[type="text"]')?.focus({ preventScroll: true }), 350); };

  return (
    <>
      <Hero onSearch={onSearch} resetKey={resetKey} />
      <VoiceSearch onVoice={onVoice} onType={onType} />
      <StatsBar />
      <ProfileStrip />
      <InstallApp />
      <CategoriesGrid onPick={onPickCategory} />
      <div ref={dirRef}>
        <ProfessionalsDirectory externalSearch={heroSearch} externalCategory={heroCategory} externalCity={heroCity} nonce={nonce} resetKey={resetKey} />
      </div>
      <HowItWorks />
      <CTA />
      <SubscribeBand />
    </>
  );
}
