"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

export const Navbar = () => {
  const route = usePathname();
  const NavLinks = [
    {
      name: "About",
      path: "/",
    },
    // {
    //   name: "Projects",
    //   path: "/projects",
    // },
    // {
    //   name: "Work",
    //   path: "/work",
    // },
  ];
  return (
    <div className="h-[72px] border-b border-foreground-500 border-primary">
      <header className="flex justify-between items-center py-4 mx-auto">
        <div className="flex items-center justify-center gap-[8px]">
          {NavLinks.length && NavLinks?.map((link, index) => {
            return (
              <Link
                href={link.path}
                key={index}
                className={`text-md mx-3 py-2 text-foreground hover:text-primary ${
                  route === link.path &&
                  "underline-offset-4 font-semibold underline decoration-wavy decoration-thickness-4 after:hidden"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>
        <ThemeSwitcher />
      </header>
    </div>
  );
};
