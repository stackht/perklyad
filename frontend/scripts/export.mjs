import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const result = spawnSync(
  process.execPath,
  [require.resolve("next/dist/bin/next"), "build"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      PERKLY_EXPORT: "1",
      NEXT_PUBLIC_API_URL: "/api",
      NEXT_PUBLIC_MOBILE_API:
        process.env.NEXT_PUBLIC_MOBILE_API || "https://perklyad.pages.dev/api",
    },
  },
);
process.exit(result.status ?? 1);
