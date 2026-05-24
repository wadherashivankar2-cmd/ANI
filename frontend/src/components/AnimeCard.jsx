import { useNavigate } from 'react-router-dom';

export default function AnimeCard({
  anime,
}) {

  const navigate = useNavigate();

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

        {anime.score && (
          <p className="mt-2 text-sm text-gray-300">
            ⭐ Score: {anime.score}
          </p>
        )}

      </div>
    </div>
  );
}