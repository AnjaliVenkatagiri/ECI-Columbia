import React from 'react';
import {
  Routes,
  Route,
  BrowserRouter as Router,
  RouterProvider,
  createHashRouter,
  createRoutesFromElements,
} from 'react-router-dom';
import BasicLayout from '../layout/layout';
// import InputData from '../forms/inputs';
import InputData from '../forms/inputs';
// import MasterData from '../forms/master';
import { ExceptionComponent } from './exception-component';
import { ChildProtectionWrapper } from './protection-wrapper';

export const AppRoutes = () => {

  const router = createHashRouter(createRoutesFromElements(
      <Route errorElement={<ExceptionComponent statusCode={403} statusMessage='Sorry, you are not authorized to access this page.' />}>
          <Route path='/' key='/' element={
              <ChildProtectionWrapper>
                  <BasicLayout />
               </ChildProtectionWrapper>
          }  >
             <Route path="/inputdata" element={<InputData/>} />
             {/* <Route path="/masterdata" element={<MasterData/>} />  */}
              <Route path='/403' key='/403' element={<ExceptionComponent statusCode={403} statusMessage='Sorry, you are not authorized to access this page.' />} />
          </Route>
            
      </Route>
    )
  );
  return <RouterProvider router={router} />;
};

export default AppRoutes;
