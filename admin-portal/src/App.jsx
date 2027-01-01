import { useEffect, useState } from 'react';
import { RouterProvider, createHashRouter } from 'react-router-dom';
import Bin from './Bin';
import Claims from './Claims';
import Customers from './Customers';
import Editor from './Editor';
import Leads from './Leads';
import Overview from './Overview';
import Policies from './Policies';
import Settings from './Settings';
import Shell from './Shell';
import SignIn from './SignIn';
import Vehicles from './Vehicles';
import Website from './Website';
import { store } from './lib/store';

const router = createHashRouter([{
  element: <Shell />,
  children: [
    { path: '/', element: <Overview /> },
    { path: '/enquiries', element: <Leads key="enquiries" kind="enquiries" /> },
    { path: '/enquiries/:openId', element: <Leads key="enquiries" kind="enquiries" /> },
    { path: '/support', element: <Leads key="support" kind="support" /> },
    { path: '/support/:openId', element: <Leads key="support" kind="support" /> },
    { path: '/policies', element: <Policies /> },
    { path: '/policies/:openId', element: <Policies /> },
    { path: '/claims', element: <Claims /> },
    { path: '/claims/:openId', element: <Claims /> },
    { path: '/customers', element: <Customers /> },
    { path: '/customers/:openId', element: <Customers /> },
    { path: '/vehicles', element: <Vehicles /> },
    { path: '/deleted', element: <Bin /> },
    { path: '/settings', element: <Settings /> },
    { path: '/website', element: <Website /> },
    { path: '/website/:id', element: <Editor /> },
    { path: '*', element: <Overview /> },
  ],
}]);

const App = () => {
  const [session, setSession] = useState({ state: 'loading' });
  useEffect(() => store.watchSession(setSession), []);

  if (session.state === 'loading') return <p className="loading" role="status">Loading</p>;
  if (session.state === 'signed-out') return <SignIn />;
  if (session.state === 'admin') return <RouterProvider router={router} />;

  return (
    <div className="card access">
      {session.state === 'no-access' ? (
        <>
          <h1>This login isn't an admin yet</h1>
          <p>In the Firebase console, open Firestore and create a document in the collection <code>admins</code> with this ID:</p>
          <p><code className="uid">{session.uid}</code></p>
        </>
      ) : (
        <>
          <h1>Couldn't check your login</h1>
          <p>Check your internet and try again.</p>
        </>
      )}
      <div className="row">
        <button type="button" className="button" onClick={() => window.location.reload()}>Try again</button>
        <button type="button" className="button button-plain" onClick={store.signOut}>Sign out</button>
      </div>
    </div>
  );
};

export default App;
