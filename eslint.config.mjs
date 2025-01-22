import globals from "globals";
import pluginJs from "@eslint/js";
import tseslint from "typescript-eslint";

/** @type {import('eslint').Linter.Config[]} */
export default [
    { files: ["**/*.{js,mjs,cjs,ts}"] },
    { languageOptions: { globals: globals.browser } },
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    {
        rules: {
            "semi": ["error", "always"],
            "quotes": ["error", "double"],
            "@typescript-eslint/explicit-function-return-type": "error",
            "@typescript-eslint/no-unused-vars": [
                "error",
                { "varsIgnorePattern": "^_" }
            ],
            "camelcase": ["error", { "properties": "always" }],
            "new-cap": ["error", { "capIsNew": false }],
            "curly": ["error", "all"],
            "no-var": "warn",
            "max-len": [
                "error",
                {
                    "code": 120,
                    "comments": 120,
                    "ignoreUrls": true,
                    "ignoreStrings": true,
                    "ignoreTemplateLiterals": true
                }
            ],
            "keyword-spacing": [
                "error",
                {
                    "overrides": {
                        "if": { "after": false },
                        "for": { "after": false },
                        "while": { "after": false },
                        "catch": { "after": false }
                    }
                }
            ],
            "object-curly-spacing": ["error", "always"],
            "no-console": ["warn", { "allow": ["warn", "error"] }]
        }
    },
    {
        files: ["log.js", "vite/config.prod.mjs", "vite/config.dev.mjs"],
        rules: {
            "@typescript-eslint/no-require-imports": "off",
            "@typescript-eslint/no-unused-vars": "off",
            "no-undef": "off",
            "semi": "off",
            "@typescript-eslint/explicit-function-return-type": "off",
            "quotes": "off",
            "no-trailing-spaces": "off"
        }
    },
    {
        files: ["**/*.test.{js,ts}", "**/__tests__/**/*.{js,ts}"],
        rules: {
            "@typescript-eslint/no-unused-vars": "off",
            "@typescript-eslint/explicit-function-return-type": "off",
            "no-console": "off",
            "max-len": "off"
        }
    }
];