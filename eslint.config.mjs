import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = [
  {
    ignores: [
      "lib/generated/prisma/**",
      "coverage/**",
      "**/*.d.ts",
      ".next/**",
      "**/.next/**",
      "__tests__/.next/**",
      // Local agent tooling and its output (excluded from git): vendored skills, verify evidence, design scratch.
      ".claude/**",
      ".verify/**",
      ".impeccable/**",
    ],
  },
  ...nextVitals,
  ...nextTypescript,
  prettier,
  {
    rules: {
      semi: ["error", "always"],
      "react/no-unescaped-entities": ["error", { forbid: [">", "}"] }],
      quotes: ["error", "double"],
      "prefer-const": "error",
      "prefer-arrow-callback": "error",
      "prefer-template": "error",
      // Only tells React Compiler to skip a component; this app does not run the compiler.
      "react-hooks/incompatible-library": "off",
    },
  },
];

export default eslintConfig;
