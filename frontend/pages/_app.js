import React from 'react';
import { Provider } from 'react-redux';
import { wrapper } from '../store';
import '../styles/globals.css';
import 'react-hot-toast/dist/react-hot-toast.css';

function MyApp({ Component, pageProps }) {
  return (
    <Provider store={wrapper.store}>
      <Component {...pageProps} />
    </Provider>
  );
}

export default wrapper.withRedux(MyApp);