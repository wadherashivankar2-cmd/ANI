import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTopRated } from '../hooks/useTopRated';
import AnimeGrid from '../components/AnimeGrid';
import PageShell, { PageHero, LoginModal } from '../components/PageShell';

export default function AlchemistPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalReason, setModalReason] = useState('');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const { data: topRatedList, isLoading: loadingTopRated } = useTopRated();

  const promptLogin = (reason) => { setModalReason(reason); setIsModalOpen(true); };
  const handleAnimeClick = (anime) => {
    const animeId = anime.uid || anime.id;
    if (animeId) navigate(`/anime/${animeId}`);
  };

  return (
    <PageShell>
      <PageHero
        badge="Top Rated"
        badgeColor="amber"
        icon="🏆"
        title="Alchemist's Choice"
        subtitle="Crimson-tier masterpieces ranked by thousands of reviewer scores — the absolute best."
        orbColor="rgba(245,158,11,0.14)"
      />
      <section>
        <AnimeGrid
          animes={topRatedList}
          isLoading={loadingTopRated}
          promptLogin={promptLogin}
          isAuthenticated={isAuthenticated}
          onAnimeClick={handleAnimeClick}
          pageSize={12}
        />
      </section>
      <LoginModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} reason={modalReason} />
    </PageShell>
  );
}
