const SMALL = 2 * 1024 * 1024, SIDE = 2000;

/**
 * Makes a large photo from a phone smaller before it is sent: quicker on mobile internet, and hosts such as Vercel refuse
 * anything above about 4.5 MB. The server makes its own final version of every photo, so this only has to be good enough.
 */
export async function shrink(file: File): Promise<Blob> {
  if (file.size <= SMALL) return file;
  try {
    const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, SIDE / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    // a JPEG has no see-through parts; everything else keeps them (a browser that cannot make WebP gives PNG)
    const small = await new Promise<Blob | null>((done) => canvas.toBlob(done, file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp', 0.9));
    return small && small.size < file.size ? small : file;
  } catch {
    return file; // a format this browser cannot open: the server decides
  }
}
