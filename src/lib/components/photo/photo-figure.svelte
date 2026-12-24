<script lang="ts">
  import type { PhotoWithImage } from "$lib/photos.types";

  import PhotoPrint from "$lib/components/photo-print/photo-print.svelte";
  import PhotoViewer from "$lib/components/photo-viewer/photo-viewer.svelte";

  interface PhotoFigureProps {
    photo: PhotoWithImage;
  }

  const { photo }: PhotoFigureProps = $props();

  let isOpen = $state(false);
</script>

<div class="mx-auto mt-2 mb-10 w-[min(300px,80%)]">
  <PhotoPrint
    captionOnHover
    onopen={() => (isOpen = true)}
    {photo}
    sizes="300px" />
</div>
<PhotoViewer
  onclose={() => (isOpen = false)}
  photo={isOpen ? photo : undefined} />
