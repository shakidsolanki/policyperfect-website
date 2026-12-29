import { StrictMode, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

/** The whole website in the browser. Calls `onStart` once it is on the screen. */
const Site = ({ onStart }) => {
  useEffect(onStart, [onStart]);
  return (
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );
};

export default Site;
