import GenreBadge from "./GenreBadge";

export default function AnimeInfo({

    description,
    genres

}) {

    return (

        <div className="space-y-6">

            <div>

                <h2 className="text-2xl font-semibold mb-2">
                    Synopsis
                </h2>

                <p className="text-gray-300 leading-7">
                    {description}
                </p>

            </div>

            <div className="flex flex-wrap gap-2">

                {genres.map((genre) => (

                    <GenreBadge
                        key={genre}
                        genre={genre}
                    />

                ))}

            </div>

        </div>
    );
}