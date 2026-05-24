export default function GenreBadge({ genre }) {

    return (

        <span
            className="
                px-3
                py-1
                bg-gray-800
                text-white
                rounded-full
                text-sm
            "
        >
            {genre}
        </span>
    );
}