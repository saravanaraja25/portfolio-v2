"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { NavItems } from "@/constants/nav-items";
import { Code2, Menu, X, ExternalLink } from "lucide-react";

export const Header = () => {
  const route = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <div className="fixed top-0 left-0 right-0 backdrop-blur-md z-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 xl:px-0">
        <div className="h-[72px] border-b border-foreground-500 border-primary">
          <header className="flex justify-between items-center py-4">
            <Link
              href="/"
              className="text-2xl font-bold text-foreground flex justify-between items-center gap-2"
            >
              <Code2 size={24} />
              Saravana <span className="text-primary">Raja</span>
            </Link>
            <div className="flex justify-between items-center gap-3">
              {/* Mobile Menu Button */}
              <button
                onClick={toggleMenu}
                className="md:hidden text-foreground hover:text-primary"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>

              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center justify-center gap-[8px]">
                {NavItems.map((link, index) => (
                  <Link
                    href={link.path}
                    key={index}
                    target={link.newTab ? "_blank" : "_self"}
                    className={`text-md mx-3 py-2 text-foreground hover:text-primary ${
                      route === link.path &&
                      "underline-offset-4 font-semibold underline decoration-wavy decoration-thickness-4 after:hidden"
                    }`}
                  >
                    {link.name}
                    {link.newTab && (
                      <ExternalLink size={16} className="inline ml-2" />
                    )}
                  </Link>
                ))}
              </div>

              <ThemeSwitcher />
            </div>
          </header>
        </div>

        {/* Mobile Navigation Menu */}
        {isMenuOpen && (
          <div className="md:hidden backdrop-blur-md border-b border-foreground-500 border-primary">
            <nav className="flex flex-col p-4">
              {NavItems.map((link, index) => (
                <Link
                  href={link.path}
                  key={index}
                  onClick={() => setIsMenuOpen(false)}
                  className={`text-md py-3 text-foreground hover:text-primary ${
                    route === link.path &&
                    "underline-offset-4 font-semibold underline decoration-wavy decoration-thickness-4 after:hidden"
                  }`}
                >
                  {link.name}
                  {link.newTab && (
                    <ExternalLink size={16} className="inline ml-2" />
                  )}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export default Header;
