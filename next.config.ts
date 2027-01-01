import type { NextConfig } from "next";

const config: NextConfig = {
  output: process.env.CIVICVOICE_STATIC_EXPORT === "1" ? "export" : undefined,
  trailingSlash: true,
};

export default config;
