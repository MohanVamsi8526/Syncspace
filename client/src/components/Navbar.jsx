
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Menu,
  X,
  LogIn,
} from "lucide-react";

export function Brand() {
  return (
    <Link to="/" className="sx-brand">
      <span className="sx-brand-mark">
        <i />
        <i />
        <i />
        <i />
      </span>

      <span>syncspace<span className="sx-brand-dot">.</span></span>
    </Link>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener("scroll", handleScroll);
  }, []);

  const links = [
    ["Product", "#product"],
    ["Features", "#features"],
    ["Use cases", "#use-cases"],
  ];

  return (
    <header
      className={`sx-nav ${scrolled ? "scrolled" : ""}`}
    >
      <div className="sx-container sx-nav-inner">
        <Brand />

        <nav className="sx-nav-links" aria-label="Main navigation">
          {links.map(([name, href]) => (
            <a key={name} href={href}>
              {name}
            </a>
          ))}
        </nav>

        <div className="sx-nav-actions">
          <Link to="/login" className="sx-login">
            <LogIn size={17} />
            Log in
          </Link>

          <Link to="/register" className="sx-nav-cta">
            Get started
            <span>
              <ArrowUpRight size={19} />
            </span>
          </Link>
        </div>

        <button
          className="sx-menu-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="sx-mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            {links.map(([name, href]) => (
              <a
                key={name}
                href={href}
                onClick={() => setOpen(false)}
              >
                {name}
              </a>
            ))}

            <Link to="/login" onClick={() => setOpen(false)}>
              Log in
            </Link>

            <Link
              to="/register"
              onClick={() => setOpen(false)}
            >
              Create your account
              <ArrowUpRight size={18} />
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
