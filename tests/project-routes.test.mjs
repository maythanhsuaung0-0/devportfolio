import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectRoute, findProject } from '../utils/projectRoutes.js';

test('preserves slugs and resolves stable and legacy fallback URLs', () => {
  const projects = [{ id: 'one', slug: 'real-project' }, { id: 'two' }, {}];
  assert.equal(projectRoute(projects[0], 0), 'real-project');
  assert.equal(projectRoute(projects[1], 1), 'project-two');
  assert.equal(projectRoute(projects[2], 2), 'experiment-3');
  assert.equal(findProject(projects, 'real-project'), projects[0]);
  assert.equal(findProject(projects, 'project-two'), projects[1]);
  assert.equal(findProject(projects, 'experiment-2'), projects[1]);
  assert.equal(findProject(projects, 'experiment-3'), projects[2]);
  assert.equal(findProject(projects, 'missing'), undefined);
});


test('a published slug wins over a matching generated route', () => {
  const projects = [{ id: 'abc' }, { slug: 'project-abc' }];
  assert.equal(projectRoute(projects[0], 0, projects), '_project-abc');
  assert.equal(findProject(projects, '_project-abc'), projects[0]);
  assert.equal(findProject(projects, 'project-abc'), projects[1]);
});
