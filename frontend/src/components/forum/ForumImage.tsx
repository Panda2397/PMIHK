export function ForumImage({
  imageSrc,
  alt,
}: {
  imageSrc: string;
  alt: string;
}) {
  return (
    <div className="mt-5 overflow-hidden rounded-3xl border border-gray-200 bg-black/5">
      <img
        src={imageSrc}
        alt={alt}
        className="max-h-[520px] w-full object-contain"
      />
    </div>
  );
}
