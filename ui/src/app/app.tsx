// eslint-disable-next-line @typescript-eslint/no-unused-vars
import styles from './app.module.css';

import NxWelcome from './nx-welcome';

import { Route, Routes, Link } from 'react-router-dom';
import AppRoutes from '../app/components/routes';

export function App() {
  return (
    <div>
      <AppRoutes />
    </div>
  );
}

export default App;
