import type { NextConfig } from "next";

const config: NextConfig = {
  output: process.env.CIVICVOICE_LOCAL_SERVER === "1" ? undefined : "export",
  trailingSlash: true,
};

export default config;
