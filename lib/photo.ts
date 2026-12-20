import sharp from "sharp";
export async function photo(f: File) {
  if (
    f.size > 4000000 ||
    !["image/jpeg", "image/png", "image/webp"].includes(f.type)
  )
    throw Error();
  const img = sharp(Buffer.from(await f.arrayBuffer()), {
    limitInputPixels: 24000000,
    failOn: "warning",
  });
  const meta = await img.metadata();
  if ("image/" + meta.format !== f.type || (meta.pages || 1) > 1) throw Error();
  return img
    .rotate()
    .resize({
      width: 1800,
      height: 1800,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 88 })
    .toBuffer();
}
