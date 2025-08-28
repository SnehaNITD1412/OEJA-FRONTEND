declare module "*.svg?react" {
  import React = require("react");
  export const ReactComponent: React.FC<React.SVGProps<SVGSVGElement>>;
  const src: string;
  export default src;
}

// Allow importing plain .jsx modules in TS files
declare module "*.jsx" {
  const Component: any;
  export default Component;
}
