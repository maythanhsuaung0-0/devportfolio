/** Preserve published slugs and give unslugged CMS entries stable, shareable URLs. */
export function projectRoute(project, index, projects = []) {
  if (typeof project.slug === 'string' && project.slug) return project.slug;
  let route = typeof project.id === 'string' && project.id ? `project-${project.id}` : `experiment-${index + 1}`;
  while (projects.some(item => item !== project && item.slug === route)) route = `_${route}`;
  return route;
}

export function findProject(projects, route) {
  return projects.find(project => project.slug === route)
    || projects.find((project, index) => projectRoute(project, index, projects) === route)
    || projects.find((project, index) => !project.slug && route === `experiment-${index + 1}`);
}

const projectTones = ['green', 'lavender', 'peach'];

export function projectTone(index) {
  return projectTones[index % projectTones.length];
}
