import React from 'react';
import { createRoot } from 'react-dom/client';
import { Presentation } from './presentation/Presentation';
import { topic } from '@topic';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><Presentation topic={topic} /></React.StrictMode>,
);
