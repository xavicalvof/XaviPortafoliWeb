import type { ImageMetadata } from 'astro';

const assets = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/images/Proyectos/**/*.{png,jpg,jpeg,webp,avif}',
  { eager: true },
);

// Keep the editorial order and include new photos from the cover's folder.
export function projectImages(project: {
  title: string;
  cover?: ImageMetadata;
  images?: { src: ImageMetadata; alt?: string }[];
}) {
  const images = [...(project.images ?? [])];
  const coverPath = Object.keys(assets).find(
    (path) => assets[path].default.src === project.cover?.src,
  );
  if (!coverPath) return images;
  const folder = coverPath.slice(0, coverPath.lastIndexOf('/') + 1);
  const included = new Set([
    project.cover?.src,
    ...images.map((image) => image.src.src),
  ]);
  for (const path of Object.keys(assets).sort((a, b) =>
    a.localeCompare(b, 'ca', { numeric: true }),
  )) {
    if (path.slice(0, path.lastIndexOf('/') + 1) !== folder) continue;
    const src = assets[path].default;
    if (included.has(src.src)) continue;
    images.push({
      src,
      alt: `${project.title} — ${path.slice(folder.length).replace(/\.[^.]+$/, '')}`,
    });
    included.add(src.src);
  }
  return images;
}
