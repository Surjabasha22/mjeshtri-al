import { useState, useRef } from 'react';
import Hero from '../components/Hero';
import StatsBar from '../components/StatsBar';
import CategoriesGrid from '../components/CategoriesGrid';
import ProfessionalsDirectory from '../components/ProfessionalsDirectory';
import HowItWorks from '../components/HowItWorks';
import CTA from '../components/CTA';

export default function Home() {
  const [heroSearch, setHeroSearch] = useState('');
  const [heroCategory, setHeroCategory] = useState('');
  const dirRef = useRef(null);

  const goToDirectory = () => {
    setTimeout(() => dirRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 90);
  };

  const onSearch = (q) => { setHeroSearch(q); setHeroCategory(''); goToDirectory(); };
  const onPickCategory = (name) => { setHeroCategory(name); setHeroSearch(''); goToDirectory(); };

  return (
    <>
      <Hero onSearch={onSearch} />
      <StatsBar />
      <CategoriesGrid onPick={onPickCategory} />
      <div ref={dirRef}>
        <ProfessionalsDirectory externalSearch={heroSearch} externalCategory={heroCategory} />
      </div>
      <HowItWorks />
      <CTA />
    </>
  );
}
