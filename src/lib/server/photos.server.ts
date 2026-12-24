import type { Photo, PhotoImage, PhotoWithImage } from "$lib/photos.types";
import type { ImageMetadata } from "astro";

import { getImage } from "astro:assets";

import entries from "../../../content/photos/photos.json";

// Prints are ~200px wide and the viewer fills the screen, so both draw from
// one set of widths.
const WIDTHS = [400, 800, 1200, 1600, 2400];

const files = import.meta.glob<ImageMetadata>("/content/photos/*.jpg", {
  eager: true,
  import: "default",
});

// An annotation, not `satisfies`: an empty photos.json is typed never[], which
// assigns to Photo[] but has no fields to read. Entries are still checked.
const photos: Photo[] = entries;

/** The photos /photos shows, in display order: every one not marked hidden. */
export function getGalleryPhotos(): Promise<PhotoWithImage[]> {
  return Promise.all(
    photos.filter((photo) => !photo.hidden).map((photo) => loadPhoto(photo)),
  );
}

/** One photo by its slug, hidden or not. */
export function getPhoto(slug: string): Promise<PhotoWithImage> {
  const photo = photos.find((candidate) => candidate.slug === slug);
  if (!photo) {
    throw new Error(
      `<Photo slug="${slug}">: not in content/photos/photos.json`,
    );
  }
  return loadPhoto(photo);
}

// Makes AVIF, WebP and JPEG at each width at build time, never enlarging: a
// file narrower than a width is used at its own width instead.
async function loadImage(file: ImageMetadata): Promise<PhotoImage> {
  const widths = [
    ...new Set(WIDTHS.map((width) => Math.min(width, file.width))),
  ];
  const [avif, webp, jpeg] = await Promise.all([
    getImage({ format: "avif", src: file, widths }),
    getImage({ format: "webp", src: file, widths }),
    getImage({ format: "jpeg", src: file, widths }),
  ]);
  return {
    height: file.height,
    src: jpeg.src,
    srcset: {
      avif: avif.srcSet.attribute,
      jpeg: jpeg.srcSet.attribute,
      webp: webp.srcSet.attribute,
    },
    width: file.width,
  };
}

async function loadPhoto(photo: Photo): Promise<PhotoWithImage> {
  const file = files[`/content/photos/${photo.slug}.jpg`];
  if (!file) {
    throw new Error(
      `content/photos/photos.json lists "${photo.slug}" but content/photos/${photo.slug}.jpg is missing`,
    );
  }
  return { ...photo, image: await loadImage(file) };
}
