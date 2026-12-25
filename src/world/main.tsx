import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './world.css';

const start = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

// Safari gets here before the fonts' styles have come, and until then it doesn't use the site's own either. A place
// that's opened by its link measures itself right away, so wait for them, or for the page if they were blocked.
const late = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].filter(({ sheet }) => !sheet);
const styled = Promise.all(late.map((link) => new Promise((done) => (link.onload = done))));
const loaded = new Promise((done) => window.addEventListener('load', done));
void Promise.race([styled, loaded]).then(start);
