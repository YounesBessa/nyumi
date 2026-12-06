// ESLint 9+ flat config (replaces .eslintrc.json, same rules)
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import prettierRecommended from "eslint-plugin-prettier/recommended";

export default tseslint.config(
  { ignores: ["dist/", "node_modules/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettierRecommended,
  {
    files: ["**/*.ts"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
    },
    rules: {
      semi: ["error", "always"],
      quotes: [
        "error",
        "double",
        { avoidEscape: true, allowTemplateLiterals: true },
      ],
      "no-console": 0,
      "prettier/prettier": ["error", { endOfLine: "auto" }],
      // Newer recommended sets made these errors; keep them as warnings as before
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": "warn",
      "preserve-caught-error": "warn",
      "no-useless-assignment": "warn",
    },
  }
);
