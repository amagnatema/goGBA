import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  {
    ignores: [".next/**", ".open-next/**", ".wrangler/**", "cloudflare-env.d.ts", "node_modules/**", "out/**", "dist/**"],
  },
  ...nextVitals,
];

export default eslintConfig;
