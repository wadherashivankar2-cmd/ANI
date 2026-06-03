export default function Skeleton({ className = "", variant = "rectangular" }) {
    const baseClass = "animate-pulse bg-gray-800/80";
    
    let variantClass = "";
    if (variant === "text") {
        variantClass = "rounded-md h-4 w-full";
    } else if (variant === "rectangular") {
        variantClass = "rounded-xl w-full h-full";
    } else if (variant === "circular") {
        variantClass = "rounded-full w-full h-full";
    } else if (variant === "title") {
        variantClass = "rounded-lg h-8 w-3/4";
    }

    return (
        <div className={`${baseClass} ${variantClass} ${className}`}></div>
    );
}
