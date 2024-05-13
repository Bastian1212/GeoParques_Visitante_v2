import React, { useState } from "react";
import { motion } from "framer-motion";
import { Outlet, Link, NavLink } from  'react-router-dom';
import { Icon } from "@iconify/react";
import Logo from "../../public/splash_screens/icon.png";
import ModalConfiguracion from "../components/modalConfiguracion/ModalConfiguracion";
import { useTranslation } from 'react-i18next';


const LayoutPrincipal = () => {

  const { t } = useTranslation();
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
        delay: 0.1,
        type: "spring",
        stiffness: 400,
        damping: 40,
      },
    },
  };



  const navLinks = t('navLinks', { returnObjects: true });
  
    // { label: "Iniciar sesión", href: "inicio-de-sesion", icon: "bx bx-log-in" },
    
    // { label: "Coctactanos", icon: "bx bx-info-circle" },
  

  return (
    <div className="layout">
      <div className="header">
        <div className="header__logo">
        <Link to="/">
          <img src={Logo} alt="logo" />
        </Link>
          <Link to="/">
          GeoParques
        </Link>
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
            <Link className="" key={link.label} to={link.href}>
            <li className="nav-item" key={link.label} onClick={closeMenu} >
              <i className={link.icon}></i>
              
                {link.label}
             
            </li>

            </Link>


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
