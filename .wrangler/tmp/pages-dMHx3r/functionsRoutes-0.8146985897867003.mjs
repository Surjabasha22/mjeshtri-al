import { onRequest as __api___path___js_onRequest } from "/tmp/push/functions/api/[[path]].js"
import { onRequest as __sitemap_xml_js_onRequest } from "/tmp/push/functions/sitemap.xml.js"

export const routes = [
    {
      routePath: "/api/:path*",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api___path___js_onRequest],
    },
  {
      routePath: "/sitemap.xml",
      mountPath: "/",
      method: "",
      middlewares: [],
      modules: [__sitemap_xml_js_onRequest],
    },
  ]