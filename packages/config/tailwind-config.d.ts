import type { Config } from "tailwindcss";

declare module "@rofodio/config/tailwind-config" {
  const config: Config;
  export default config;
}
