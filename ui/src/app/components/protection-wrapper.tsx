import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export const ChildProtectionWrapper = ({ children }: { children: JSX.Element }) => {
    const userId = 1;
    // const [authState] = useRecoilState(authAtom)
    let location = useLocation();
    // const user = JSON.parse(localStorage.getItem('auth'))


    
         // console.log(user.userName,'userName')
        // Redirect them to the /login page, but save the current location they were
        // trying to go to when they were redirected. This allows us to send them
        // along to that page after they login, which is a nicer user experience
        // than dropping them off on the home page.
        // return <Navigate to="/login" state={{ from: location }} replace />;
   




    return children;
}