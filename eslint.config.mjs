import globals from "globals";
import pluginJs from "@eslint/js";
import tseslint from "typescript-eslint";

/** @type {import('eslint').Linter.Config[]} */
export default [
    {files: ["**/*.{js,mjs,cjs,ts}"]},
    {languageOptions: {globals: globals.browser}},
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    {
        rules: {
            "semi": ["error", "always"], // Erzwingt das Setzen von Semikolons
        }
    },
    {
        files: ["log.js", "vite/config.prod.mjs"],
        rules: {
            "@typescript-eslint/no-require-imports": "off", // Deaktiviert das require() Import Verbot
            "@typescript-eslint/no-unused-vars": "off", // Deaktiviert die Warnung für ungenutzte Variablen
            "no-undef": "off",
            "semi": "off"
        }
    }
];