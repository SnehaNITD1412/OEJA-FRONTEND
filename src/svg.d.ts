declare module "*.svg?react" {
  import type React from 'react';
  export const ReactComponent: React.FC<React.SVGProps<SVGSVGElement>>;
  const src: string;
  export default src;
}

// Allow importing plain .jsx modules in TS files
declare module "*.jsx" {
  const Component: unknown;
  export default Component;
}
