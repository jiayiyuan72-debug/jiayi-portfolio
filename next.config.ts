import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/2025", destination: "/2025/index.html" },
        { source: "/2025/", destination: "/2025/index.html" },
        { source: "/2025/main", destination: "/2025/main.html" },
        { source: "/2025/travel", destination: "/2025/travel.html" },
        { source: "/2025/friends", destination: "/2025/friends.html" },
        { source: "/2025/wall", destination: "/2025/wall.html" },
        { source: "/2025/christmas", destination: "/2025/christmas/index.html" },
        { source: "/2025/christmas/", destination: "/2025/christmas/index.html" },
        { source: "/christmas", destination: "/2025/christmas/index.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
