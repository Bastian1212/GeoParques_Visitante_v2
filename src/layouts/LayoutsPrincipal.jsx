import React, { useState } from "react";
import { motion } from "framer-motion";
import { Outlet, Link } from  'react-router-dom';
import { Icon } from "@iconify/react";
import ModalConfiguracion from "../components/modalConfiguracion/ModalConfiguracion";
const LayoutPrincipal = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen((prevIsOpen) => !prevIsOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  // framer motion variant for navbar animation
  const navbar = {
    open: {
      clipPath: "polygon(0 100%, 100% 100%, 100% 0, 0 0)",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 40,
      },
    },
    closed: {
      clipPath: "polygon(0 100%, 100% 100%, 100% 100%, 0% 100%)",
      transition: {
        delay: 0.90,
        type: "spring",
        stiffness: 400,
        damping: 40,
      },
    },
  };



  const navLinks = [
    { label: "Inicio", href: "", icon: "bx bx-home" },
    { label: "Mapa", href: "mapa", icon: "bx bx-map-alt" },
    { label: "Especies", href: "especies", icon: "bx bxs-tree" },
    {label: "QR" ,  href:"qr", icon: "bx bx-qr bx-flip-horizontal" },
    { label: "Sugerencia", href: "sugerencias", icon: "bx bx-edit" },
  
    // { label: "Iniciar sesión", href: "inicio-de-sesion", icon: "bx bx-log-in" },
    
    // { label: "Coctactanos", icon: "bx bx-info-circle" },
  ];

  return (
    <div className="layout">
      <div className="header">
        <div className="header__logo">
          <h1>GeoParques</h1>
        </div>
        <div className="header__icon">
          <i className="bx bx-menu" onClick={toggleMenu}></i>
        </div>
        <motion.ul
          className="header__nav"
          animate={isOpen ? "open" : "closed"}
          variants={navbar}
        >
          {navLinks.map((link) => (
            <li className="nav-item" key={link.label} onClick={closeMenu}>
              <i className={link.icon}></i>
              <Link className="" key={link.label} to={link.href}>
                {link.label}
              </Link>
            </li>


          ))}

            <li className="nav-item" key={"config"}>
              <i className={"bx bx-cog"}></i>
              <button onClick={()=>document.getElementById('my_modal_3_config').showModal()}>
                  
                  <p>config</p>
              </button>
          </li>

        </motion.ul>
      </div>
      <main className="main">
        <div className="body">
          <Outlet />
          <ModalConfiguracion />

        </div>
      </main>
    </div>
  );
};

export default LayoutPrincipal;
