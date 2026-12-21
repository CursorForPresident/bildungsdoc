export async function compressImageFile(file: File) {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1600;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas fehlt");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const qualities = [0.82, 0.68, 0.52];
  for (const type of ["image/webp", "image/jpeg"] as const) {
    for (const quality of qualities) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
      if (blob && blob.size > 0 && blob.size <= 1_800_000) {
        return { blob, originalBytes: file.size, compressedBytes: blob.size };
      }
    }
  }
  throw new Error("Dieses Bild kann nicht verkleinert werden. Bitte ein kleineres JPG oder PNG wählen.");
}
