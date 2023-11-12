import React, { useState } from 'react';
import OpcionMarcadores from './OpcionMarcadores/OpcionMarcadores';

const Drawer = ({setDrawerOpen,isDrawerOpen, toggleDrawer}) => {
  

  return (
    <div className="">
      <div className={`drawer ${isDrawerOpen ? 'open' : ''}`}>
        <input id="my-drawer" type="checkbox" className="drawer-toggle" checked={isDrawerOpen} readOnly />
        <div className="drawer-content ">
          {/* Page content here */}
           
        </div>
        <div className="drawer-side ">
          <label htmlFor="my-drawer" aria-label="close sidebar" className="drawer-overlay" onClick={toggleDrawer}></label>
          <ul className="menu p-4 w-80 min-h-full bg-white text-base-content">
            {/* Sidebar content here */}
            <OpcionMarcadores/>
            <OpcionMarcadores/>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Drawer;
