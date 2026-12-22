import { workbenchViteConfig } from "../../packages/workbench/vite";

process.env.VITE_SITE_API_ONLY = "true";

export default workbenchViteConfig(new URL("./", import.meta.url));
