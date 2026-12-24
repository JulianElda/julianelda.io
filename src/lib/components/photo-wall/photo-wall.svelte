<script lang="ts">
  import type { PhotoWithImage } from "$lib/photos.types";

  import PhotoPrint from "$lib/components/photo-print/photo-print.svelte";
  import PhotoViewer from "$lib/components/photo-viewer/photo-viewer.svelte";

  interface PhotoWallProps {
    photos: PhotoWithImage[];
  }

  const { photos }: PhotoWallProps = $props();

  let openSlug: string | undefined = $state();
  let openPhoto = $derived(photos.find((photo) => photo.slug === openSlug));
</script>

<!-- Columns, not a grid: prints keep their own aspect ratio and stack like a
     masonry wall, at least 136px wide and at most three across. -->
<div class="columns-[136px_3] gap-x-[clamp(14px,4vw,28px)]">
  {#each photos as photo (photo.slug)}
    <div class="mb-[clamp(14px,4vw,28px)] break-inside-avoid">
      <PhotoPrint
        captionOnHover
        onopen={() => (openSlug = photo.slug)}
        {photo}
        sizes="(min-width: 720px) 208px, 45vw" />
    </div>
  {/each}
</div>

<PhotoViewer
  onclose={() => (openSlug = undefined)}
  photo={openPhoto} />
