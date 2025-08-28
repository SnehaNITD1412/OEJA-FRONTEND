/// <reference types="vite/client" />

// Permit importing JSX modules from TS files
declare module "*.jsx" {
  const Component: any;
  export default Component;
}
