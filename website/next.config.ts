import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Plain files in out/, for GitHub Pages
  output: "export",

  // Writes /x/index.html instead of /x.html: GitHub Pages can't serve /x when there is also
  // a folder x/, as there is for every section
  trailingSlash: true,
};

export default nextConfig;
