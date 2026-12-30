import { photos } from "@/lib/photos";
import { isAllowedStoredImage, isBlobImage, isLocalBrandAsset, isLocalUpload } from "@/lib/cms/public-safe";

export type ApprovedMediaItem = { url: string; name: string; alt: string };

export function repositoryMedia(): ApprovedMediaItem[] {
  return Object.entries(photos)
    .map(([name, photo]) => ({ url: photo.src, name, alt: photo.alt }))
    .filter((item) => isAllowedStoredImage(item.url));
}

export function isApprovedMediaUrl(url: string) {
  if (isLocalUpload(url) || isLocalBrandAsset(url) || isBlobImage(url)) return true;
  return repositoryMedia().some((item) => item.url === url);
}
