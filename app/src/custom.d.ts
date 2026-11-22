/// <reference types="vite-plugin-svgr/client" />
declare module "*.jpg" {
  const value: string;
  export default value;
}
declare module "*.png" {
  const value: string;
  export default value;
}
declare module "*.module.scss" {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}
declare module "*.webp" {
  const value: string;
  export default value;
}
declare module "*.pdf" {
  const value: string;
  export default value;
}
