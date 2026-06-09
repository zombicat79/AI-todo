# Framework-Agnostic Web App Quickstart

This repository is a small, framework-agnostic starter for building modern web applications with TypeScript and Webpack.

## What this project includes

- TypeScript compilation with `ts-loader`
- Webpack development and production configurations
- CSS support via `style-loader` / `css-loader` and extraction for production
- Static asset bundling for images and icons
- HTML template generation with `html-webpack-plugin`
- Built-in development server with HMR and live reload
- Basic test runner via Jest and `ts-jest`
- Linting with ESLint and TypeScript type-checking with `tsc --noEmit`
- Optional local mock API support via `json-server`

## Intended scope

This boilerplate is intended for quickstarting a front-end project without imposing a UI framework.
It is a good fit for prototypes, small single-page apps, static landing pages, or any project where you want a clean TypeScript + Webpack foundation before adding framework-specific libraries.

It does not include React, Vue, Angular, or any opinionated front-end framework, so you can add your own stack on top of it.

## How to use it

1. Install dependencies:

```bash
npm install
```

2. Create a local `.env` file if required by your workflow.
   The current project uses `WEBPACK_ENV` in the build scripts, but the scripts also set it directly when run via npm.

3. Run the development server:

```bash
npm run dev
```

4. Build a production bundle:

```bash
npm run build
```

5. Run tests:

```bash
npm test
```

6. Run lint/type-check:

```bash
npm run lint
```

## Notes

- `npm run dev` starts the Webpack Dev Server on port `3000`.
- `npm run build` runs tests first and then bundles the app for production.
- `npm run mock:db` starts a JSON server using `db/db.json` on port `3001`.

This project is best used as a general-purpose quickstart template for browser-based TypeScript apps, and can be extended with any UI framework or runtime tooling you choose.

## Next steps: add React

If you want to use React with this boilerplate, the general steps are:

1. Install React dependencies:

```bash
npm install react react-dom
npm install --save-dev @types/react @types/react-dom babel-loader @babel/core @babel/preset-env @babel/preset-react @babel/preset-typescript
```

2. Add a `babel.config.js` file with React and TypeScript presets.
3. Update webpack to process `.tsx` files with `babel-loader` and/or `ts-loader`.
4. Rename your entry file to `index.tsx` and add a minimal React root component.
5. Adjust `tsconfig.json` to include `jsx: "react-jsx"`.

This keeps the core Webpack + TypeScript foundation while letting you layer React on top.
