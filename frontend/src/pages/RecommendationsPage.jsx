import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRecommendations } from '../hooks/useRecommendations';
import AnimeGrid from '../components/AnimeGrid';
import PageShell, { PageHero, LoginModal } from '../components/PageShell';

export default function RecommendationsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalReason, setModalReason] = useState('');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const { recommendations, isLoading } = useRecommendations();

  const promptLogin = (reason) => { setModalReason(reason); setIsModalOpen(true); };
  const handleAnimeClick = (anime) => {
    const animeId = anime.uid || anime.id;
    if (animeId) navigate(`/anime/${animeId}`);
  };

  return (
    <PageShell>
      <PageHero
        badge="Personalized"
        badgeColor="brand"
        icon="⭐"
        title="Recommended for You"
        subtitle="Personalized recommendations based on your favorite anime and taste profile."
        orbColor="rgba(124,58,237,0.18)"
      />
      <section>
        <AnimeGrid
          animes={recommendations}
          isLoading={isLoading}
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
