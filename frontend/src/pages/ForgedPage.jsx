import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useColdStartPreferences } from '../hooks/useColdStartPreferences';
import { useForgedList } from '../hooks/useForgedList';
import AnimeGrid from '../components/AnimeGrid';
import PageShell, { PageHero, LoginModal } from '../components/PageShell';

export default function ForgedPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalReason, setModalReason] = useState('');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const { data: preferences, isLoading: loadingPreferences } = useColdStartPreferences();
  const genres = preferences?.genres || [];
  const { data: forgedList, isLoading: loadingForged } = useForgedList(genres);

  const promptLogin = (reason) => { setModalReason(reason); setIsModalOpen(true); };
  const handleAnimeClick = (anime) => {
    const animeId = anime.uid || anime.id;
    if (animeId) navigate(`/anime/${animeId}`);
  };

  return (
    <PageShell>
      <PageHero
        badge="Personalized"
        badgeColor="cyan"
        icon="🔥"
        title="Forged for You"
        subtitle={isAuthenticated
          ? 'Custom suggestions built from your preferences and viewing patterns.'
          : 'Genre-matched selections tailored to your selected categories.'}
        orbColor="rgba(6,182,212,0.15)"
      />
      <section>
        <AnimeGrid
          animes={forgedList}
          isLoading={loadingForged || loadingPreferences}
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
