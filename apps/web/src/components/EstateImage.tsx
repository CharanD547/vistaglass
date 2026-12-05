interface EstateImageProps {
  name: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function EstateImage({
  name,
  alt,
  width,
  height,
  className,
  priority = false,
  sizes,
}: EstateImageProps) {
  return (
    <picture className={className}>
      <source srcSet={`/estate/${name}.avif`} type="image/avif" sizes={sizes} />
      <img
        src={`/estate/${name}.webp`}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        sizes={sizes}
      />
    </picture>
  );
}
