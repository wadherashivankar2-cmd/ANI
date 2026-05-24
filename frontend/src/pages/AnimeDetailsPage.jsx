import { useParams } from "react-router-dom";

import { useQuery } from "@tanstack/react-query";

import AnimeHeader from "../components/AnimeHeader";

import AnimeInfo from "../components/AnimeInfo";

import { getAnimeDetails }
from "../services/animeService";


export default function AnimeDetailsPage() {

    const { id } = useParams();

    const {

        data: anime,

        isLoading,

        error

    } = useQuery({

        queryKey: ["anime-details", id],

        queryFn: () => getAnimeDetails(id),

        staleTime: 1000 * 60 * 60
    });

    if (isLoading) {

        return <p>Loading...</p>;
    }

    if (error || anime?.error) {

        return <p>Failed to load anime.</p>;
    }

    return (

        <div
            className="
                max-w-6xl
                mx-auto
                p-6
                grid
                md:grid-cols-3
                gap-8
            "
        >

            <div>

                <img
                    src={anime.image_url}
                    alt={anime.title}
                    className="rounded-xl"
                />

            </div>

            <div className="md:col-span-2 space-y-8">

                <AnimeHeader
                    title={anime.title}
                    year={anime.year}
                    score={anime.score}
                    episodes={anime.episodes}
                />

                <AnimeInfo
                    description={anime.description}
                    genres={anime.genres}
                />

            </div>

        </div>
    );
}