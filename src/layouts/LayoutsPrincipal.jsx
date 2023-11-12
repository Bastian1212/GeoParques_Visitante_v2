import React, { useState } from "react";
import { motion } from "framer-motion";
import {Outlet, Navigate,  Link} from "react-router-dom"
import { Icon } from '@iconify/react';
const LayoutPrincipal = () => {
  const [isOpen, setIsOpen] = useState(false);

  // framer motion variant for navbar animation
  const navbar = {
    open: {
      clipPath: 'polygon(0 100%, 100% 100%, 100% 0, 0 0)',
      transition: {
        type: "spring",
        stiffness: 200,
        restDelta: 1,
      },
    },
    closed: {
      clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0% 100%)',
      transition: {
        delay: 0.5,
        type: "spring",
        stiffness: 400,
        damping: 40,
      },
    },
  };

  const navLinks = [
    { label: "Inicio",   href: "", icon: "bx bx-home" },
    { label: "Mapa", href: "mapa" ,icon: "bx bx-info-circle" },
    { label: "Especies",  href: "especies", icon: "bx bx-edit" },
    { label: "Sugerencia",  href: "sugerencias", icon: "bx bx-edit" },
    { label: "Camara QR", icon: "bx bx-info-circle" },
    // { label: "Coctactanos", icon: "bx bx-info-circle" },
  ];

  return (
    <div className="layout">
      <div className="header">
        <div className="header__logo">
          <h1>GeoParques</h1>
        </div>
        <div className="header__icon">
          <i className="bx bx-menu" onClick={() => setIsOpen((isOpen) => !isOpen)}></i>
        </div>
        <motion.ul
          className="header__nav"
          animate={isOpen ? "open" : "closed"}
          variants={navbar}
        >
          {navLinks.map((link) => (
            <li className="nav-item" key={link.label} onClick={() => setIsOpen((isOpen) => !isOpen)}>
              <i className={link.icon}></i>

              <Link
                className=""
                key={link.label}
                to={link.href}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </motion.ul>
      </div>
      
      <main className="main">
        <div className="body ">
            <Outlet/>
        </div>
        
      </main>
    </div>
  );
};

export default LayoutPrincipal;
