// PREVIEW=1 builds a static copy of the storefront for sharing a design link.
// The normal build is a full server app, ready for orders, stock and admin.
const preview = process.env.PREVIEW === '1';

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  ...(preview && { output: 'export', assetPrefix: './', env: { NEXT_PUBLIC_ASSET_BASE: '.' } }),
};

export default nextConfig;
