/// <reference types="vite/client" />

// Permit importing JSX modules from TS files
declare module "*.jsx" {
  const Component: unknown;
  export default Component;
}
