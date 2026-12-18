let activeTransition;
let workOrigin;

export function projectExpansionFinished() {
  if (activeTransition?.pathname === window.location.pathname) {
    return activeTransition.finished;
  }
}

function linkActivation(event) {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function transitionProject(event, source, href, navigate, findDestination, onFinish) {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  event.preventDefault();
  const pathname = new URL(href, window.location.href).pathname;
  if (activeTransition) {
    if (activeTransition.pathname === pathname) return;
    const previous = activeTransition;
    previous.cancel();
    previous.finished.then(() => {
      if (source.isConnected && !activeTransition) startProjectTransition(source, pathname, href, navigate, findDestination, onFinish);
    });
    return;
  }
  startProjectTransition(source, pathname, href, navigate, findDestination, onFinish);
}

function startProjectTransition(source, pathname, href, navigate, findDestination, onFinish) {
  const root = document.documentElement;
  let destination;
  let stopWaiting;
  let cancelled = false;

  root.dataset.projectTransition = '';
  root.style.setProperty('--project-transition-color', getComputedStyle(source).getPropertyValue('--project-row-fill'));
  source.dataset.projectSurface = '';
  const transition = document.startViewTransition(() => {
    delete source.dataset.projectSurface;
    if (cancelled) return;

    // Wait for the route and its shared surface to render before taking the new snapshot.
    return new Promise(resolve => {
      const observer = new MutationObserver(checkDestination);
      const timeout = setTimeout(() => {
        transition.skipTransition();
        stopWaiting();
      }, 900);
      stopWaiting = () => {
        clearTimeout(timeout);
        observer.disconnect();
        resolve();
      };

      function checkDestination() {
        if (window.location.pathname !== pathname) return;
        destination = findDestination();
        if (!destination) return;
        destination.dataset.projectSurface = '';
        stopWaiting();
      }

      observer.observe(document.body, { childList: true, subtree: true, attributes: true });
      navigate(href);
      checkDestination();
    });
  });

  function cancel() {
    cancelled = true;
    transition.skipTransition();
    stopWaiting?.();
  }
  function cleanup() {
    delete source.dataset.projectSurface;
    if (destination) delete destination.dataset.projectSurface;
    delete root.dataset.projectTransition;
    root.style.removeProperty('--project-transition-color');
    window.removeEventListener('popstate', cancel);
    activeTransition = undefined;
    if (!cancelled && destination?.isConnected) onFinish?.(destination);
  }
  window.addEventListener('popstate', cancel);
  transition.ready.catch(() => {});
  activeTransition = { pathname, cancel, finished: transition.finished.then(cleanup, cleanup) };
}

export function expandProject(event, href, navigate) {
  if (!linkActivation(event)) return;

  const row = event.currentTarget;
  workOrigin = { pathname: row.pathname, scrollTop: row.parentElement.scrollTop };
  if (location.hash !== '#experiments') {
    // Keep Work as the return destination if the visitor uses browser Back.
    history.replaceState(history.state, '', '#experiments');
  }
  transitionProject(event, row, href, navigate, () => document.querySelector('.project-case-surface'));
}

export function collapseProject(event, projectHref, navigate) {
  if (!linkActivation(event)) return;

  const surface = document.querySelector('.project-case-surface');
  if (!surface) return;

  const projectPath = new URL(projectHref, window.location.href).pathname;
  transitionProject(event, surface, '/#experiments', navigate, () => {
    const list = document.querySelector('.scene-1.is-active .robot-project-list');
    if (!list) return null;
    const row = Array.from(list.querySelectorAll('a')).find(link => link.pathname === projectPath);
    if (!row) return null;

    if (workOrigin?.pathname === projectPath) list.scrollTop = workOrigin.scrollTop;
    const offset = row.offsetTop;
    if (offset < list.scrollTop) list.scrollTop = offset;
    else if (offset + row.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = Math.min(offset, offset + row.offsetHeight - list.clientHeight);
    }
    return row;
  }, row => row.focus({ preventScroll: true }));
}
