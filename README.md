# Shruti backend

## Environment

Copy `.env.example` to `.env` and configure MongoDB, admin login, JWT, and
Cloudinary credentials. Keep `.env` private. Cloudinary uploads use:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Run the API locally with `npm run dev`. Admin uploads are signed by the
authenticated API and sent directly from the browser to Cloudinary; the API
secret is never sent to the browser. The admin accepts JPG, PNG, WebP, or GIF
images up to 10 MB, and MP4, WebM, or MOV videos up to 100 MB.

## Existing frontend images

`npm run migrate:frontend-images` uploads image files under
`shruti-frontend/public/images` to Cloudinary and writes their URL mapping to
`shruti-frontend/src/data/cloudinaryImageMap.ts`. It uses stable public IDs and
overwrites the same Cloudinary assets when run again. The frontend resolves
those mappings through `shruti-frontend/src/data/imageUrl.ts`.

## Sync existing galleries

After MongoDB and Cloudinary are configured, run `npm run sync:frontend-content`
once to seed the existing artwork, traditional art, and summer camp photo
galleries into MongoDB. Existing matching records are left unchanged, so the
command can be rerun safely without overwriting admin edits. Seeded records are
published and use their existing Cloudinary URLs. This sync does not create
summer camp video records because the current frontend has no video assets.
