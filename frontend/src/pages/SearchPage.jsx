// src/pages/SearchPage.jsx

import { useEffect, useState } from 'react';

import {
  autocompleteSearch,
  fullSearch,
} from '../services/searchService';

import useDebounce from '../hooks/useDebounce';

import AnimeCard from '../components/AnimeCard';

export default function SearchPage() {

  // -----------------------------------
  // STATE
  // -----------------------------------
  const [query, setQuery] = useState('');

  // autocomplete suggestions
  const [suggestions, setSuggestions] =
    useState([]);

  // full search results
  const [searchResults, setSearchResults] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [page, setPage] = useState(1);

  const [total, setTotal] = useState(0);

  const LIMIT = 10;

  // -----------------------------------
  // DEBOUNCE
  // -----------------------------------
  const debouncedQuery =
    useDebounce(query, 300);

  // -----------------------------------
  // TOTAL PAGES
  // -----------------------------------
  const totalPages =
    Math.ceil(total / LIMIT);

  // -----------------------------------
  // AUTOCOMPLETE
  // -----------------------------------
  useEffect(() => {

    const fetchAutocomplete = async () => {

      if (!debouncedQuery.trim()) {

        setSuggestions([]);

        return;
      }

      try {

        const data =
          await autocompleteSearch(
            debouncedQuery
          );

        setSuggestions(data.results);

      } catch (error) {

        console.error(
          'Autocomplete failed:',
          error
        );
      }
    };

    fetchAutocomplete();

  }, [debouncedQuery]);

  // -----------------------------------
  // FULL SEARCH
  // -----------------------------------
  const handleSearch = async (
    newPage = 1
  ) => {

    if (!query.trim()) return;

    try {

      setLoading(true);

      const data = await fullSearch(
        query,
        newPage,
        LIMIT
      );

      setSearchResults(data.results);

      setTotal(data.total);

      setPage(data.page);

      // remove autocomplete after search
      setSuggestions([]);

    } catch (error) {

      console.error(
        'Search failed:',
        error
      );

    } finally {

      setLoading(false);
    }
  };

  // -----------------------------------
  // ENTER KEY
  // -----------------------------------
  const handleKeyDown = (e) => {

    if (e.key === 'Enter') {

      handleSearch(1);
    }
  };

  return (

    <div className="mx-auto max-w-6xl p-6">

      {/* TITLE */}
      <h1
        className="
          mb-8
          text-4xl
          font-bold
          text-white
        "
      >
        Anime Search
      </h1>

      {/* SEARCH BAR */}
      <div className="relative mb-8">

        <div className="flex gap-3">

          <input
            type="text"
            value={query}
            placeholder="Search anime..."
            onChange={(e) =>
              setQuery(e.target.value)
            }
            onKeyDown={handleKeyDown}
            className="
              flex-1
              rounded-xl
              border
              border-gray-700
              bg-[#111827]
              px-4
              py-3
              text-white
              placeholder-gray-400
              outline-none
              focus:border-blue-500
              focus:ring-2
              focus:ring-blue-400/20
            "
          />

          <button
            onClick={() => handleSearch(1)}
            className="
              rounded-xl
              bg-blue-600
              px-6
              py-3
              font-medium
              text-white
              transition
              hover:bg-blue-500
            "
          >
            Search
          </button>

        </div>

        {/* AUTOCOMPLETE */}
        {suggestions.length > 0 && (

          <div
            className="
              absolute
              z-20
              mt-2
              w-full
              overflow-hidden
              rounded-xl
              border
              border-gray-700
              bg-[#111827]
              shadow-xl
            "
          >

            {suggestions.map((anime) => (

              <div
                key={anime.uid}
                onClick={() => {

                  setQuery(anime.title);

                  setSuggestions([]);

                  handleSearch(1);
                }}
                className="
                  flex
                  cursor-pointer
                  items-center
                  gap-3
                  border-b
                  border-gray-700
                  p-3
                  transition
                  hover:bg-gray-800
                "
              >

                <img
                  src={anime.image_url}
                  alt={anime.title}
                  className="
                    h-14
                    w-10
                    rounded
                    object-cover
                  "
                />

                <span className="text-white">

                  {anime.title}

                </span>

              </div>

            ))}

          </div>

        )}

      </div>

      {/* LOADING */}
      {loading && (

        <p className="text-gray-300">

          Searching...

        </p>

      )}

      {/* RESULTS */}
      {!loading &&
        searchResults.length > 0 && (

        <div
          className="
            grid
            grid-cols-1
            gap-6
          "
        >

          {searchResults.map((anime) => (

            <AnimeCard
              key={anime.uid}
              anime={anime}
            />

          ))}

        </div>

      )}

      {/* NO RESULTS */}
      {!loading &&
        query &&
        searchResults.length === 0 && (

        <p className="text-gray-400">

          No anime found.

        </p>

      )}

      {/* PAGINATION */}
      {!loading &&
        totalPages > 1 && (

        <div
          className="
            mt-10
            flex
            items-center
            justify-center
            gap-4
          "
        >

          {/* PREV */}
          <button
            disabled={page === 1}
            onClick={() =>
              handleSearch(page - 1)
            }
            className="
              rounded-lg
              border
              border-gray-600
              px-4
              py-2
              text-white
              transition
              hover:bg-gray-800
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            Prev
          </button>

          {/* PAGE INFO */}
          <span className="text-white">

            Page {page} of {totalPages}

          </span>

          {/* NEXT */}
          <button
            disabled={page === totalPages}
            onClick={() =>
              handleSearch(page + 1)
            }
            className="
              rounded-lg
              border
              border-gray-600
              px-4
              py-2
              text-white
              transition
              hover:bg-gray-800
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            Next
          </button>

        </div>

      )}

    </div>
  );
}