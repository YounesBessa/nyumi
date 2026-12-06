import js from "@eslint/js";
import eslintReact from "@eslint-react/eslint-plugin";
import prettierRecommended from "eslint-plugin-prettier/recommended";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "android", "ios", "node_modules"] },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      eslintReact.configs["recommended-typescript"],
      prettierRecommended,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: globals.browser,
    },
    rules: {
      semi: ["error", "always"],
      quotes: ["error", "double"],
      "no-console": "off",
      "no-control-regex": "off",
      // Same severity as typescript-eslint v5's recommended set (the previous setup).
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": "warn",
      "@typescript-eslint/no-unused-expressions": "warn",
      // Prettier 3 changed the default to "all"; keep the existing code style.
      "prettier/prettier": [
        "error",
        { endOfLine: "auto", trailingComma: "es5" },
      ],
    },
  }
);
