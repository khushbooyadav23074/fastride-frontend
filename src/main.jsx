// frontend/src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './redux/store';

// --- Font Awesome Imports and Configuration ---
import { library } from '@fortawesome/fontawesome-svg-core';
import { fas } from '@fortawesome/free-solid-svg-icons';


library.add(fas); // This line is crucial! Add all necessary icon packs here
// --- End Font Awesome Configuration ---

// Core CSS imports
import 'bootstrap/dist/css/bootstrap.min.css';
import './assets/styles/global.css';
import './App.css';

import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
);