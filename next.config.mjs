// PREVIEW=1 builds a static copy of the storefront for sharing a design link.
// The normal build is a full server app with the dashboard; its files end in .admin.tsx/.admin.ts so the static copy leaves them out.
const preview = process.env.PREVIEW === '1';
const api = process.env.API_URL;

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  pageExtensions: preview ? ['tsx', 'ts'] : ['admin.tsx', 'admin.ts', 'tsx', 'ts'],
  ...(preview && { output: 'export', assetPrefix: './', env: { NEXT_PUBLIC_ASSET_BASE: '.' } }),
  // no other site may show these pages inside its own (tricked clicks)
  ...(!preview && {
    headers: async () => [{
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    }],
  }),
  // photos uploaded in the dashboard are kept by the backend
  ...(!preview && api && { rewrites: async () => [{ source: '/uploads/:name', destination: `${api.replace(/\/api\/v1$/, '')}/uploads/:name` }] }),
};

export default nextConfig;
