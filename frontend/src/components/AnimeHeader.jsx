export default function AnimeHeader({

    title,
    year,
    score,
    episodes

}) {

    return (

        <div className="space-y-2">

            <h1 className="text-4xl font-semibold">
                {title}
            </h1>

            <div className="flex gap-4 text-gray-400">

                <span>⭐ {score}</span>

                <span>{year}</span>

                <span>{episodes} Episodes</span>

            </div>

        </div>
    );
}