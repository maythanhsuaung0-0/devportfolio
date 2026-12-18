import { getPortfolioData } from "../../utils/portfolio";
import { projectRoute } from "../../utils/projectRoutes";

export default async function sitemap() {
  const base = "https://maythanhsu.dev";
  const { projects = [] } = await getPortfolioData();
  return [{ url: base, lastModified: new Date() }, ...projects.map((project, index) => ({ url: `${base}/work/${projectRoute(project, index, projects)}`, lastModified: new Date() }))];
}
