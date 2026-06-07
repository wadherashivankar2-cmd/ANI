import { useNavigate } from 'react-router-dom';

export default function AnimeCard({
  anime,
}) {

  const navigate = useNavigate();

  const parseGenres = (genresData) => {
    if (!genresData) return [];
    
    let rawList = [];
    if (Array.isArray(genresData)) {
      rawList = genresData;
    } else if (typeof genresData === 'string') {
      const trimmed = genresData.trim();
      if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
        try {
          const normalized = trimmed.replace(/'/g, '"');
          const parsed = JSON.parse(normalized);
          if (Array.isArray(parsed)) {
            rawList = parsed;
          }
        } catch (e) {
          rawList = trimmed
            .replace(/[\[\]']/g, '')
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);
        }
      } else {
        rawList = trimmed.split(',').map(s => s.trim()).filter(Boolean);
      }
    }
    
    return rawList.map(genre => {
      if (typeof genre === 'string') return genre;
      if (genre && typeof genre === 'object' && genre.name) return genre.name;
      return null;
    }).filter(Boolean);
  };

  const parsedGenres = parseGenres(anime.genres || anime.genre);

  return (
    <div
      onClick={() =>
        navigate(`/anime/${anime.uid}`)
      }
      className="
        flex
        cursor-pointer
        gap-4
        rounded-2xl
        border
        border-gray-700
        bg-[#111827]/80
        p-4
        transition
        duration-200
        hover:scale-[1.02]
        hover:border-blue-500
      "
    >
      {/* IMAGE */}
      <img
        src={anime.image_url}
        alt={anime.title}
        className="
          h-28
          w-20
          rounded-lg
          object-cover
          shadow-md
        "
      />

      {/* INFO */}
      <div className="flex flex-col justify-center">

        <h2
          className="
            text-lg
            font-semibold
            text-white
          "
        >
          {anime.title}
        </h2>

        {parsedGenres.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {parsedGenres.map((genre) => (
              <span
                key={genre}
                className="px-2 py-0.5 text-[10px] font-medium tracking-wide text-slate-300 bg-slate-800/50 border border-slate-700/40 rounded-md shadow-sm backdrop-blur-sm"
              >
                {genre}
              </span>
            ))}
          </div>
        )}

        {anime.score && (
          <p className="mt-2 text-sm text-gray-300">
            ⭐ Score: {anime.score}
          </p>
        )}

      </div>
    </div>
  );
}