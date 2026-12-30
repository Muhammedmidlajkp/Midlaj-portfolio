import { StrictMode } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App from './App.jsx';
import ErrorBoundary from './components/UI/ErrorBoundary.jsx';
import ProjectPage from './components/Pages/ProjectPage.jsx';

export { caseStudies } from './data/caseStudies.js';

// Used only at build time by scripts/prerender.mjs: the page is rendered to
// HTML once, so crawlers, link previews and slow connections get real content
// before any JavaScript runs. The browser then hydrates it (see main.jsx).
export function render() {
  return renderToString(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
}

// The project pages are plain HTML with no JavaScript, so nothing hydrates them.
export const renderProject = (id) => renderToStaticMarkup(<ProjectPage id={id} />);
