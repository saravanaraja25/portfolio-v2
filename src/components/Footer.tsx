import React from "react";
import { socialLinks } from "@/lib/constants";

const Footer = () => {
  return (
    <div className="h-[60px] border-t border-foreground-500 border-primary flex items-center justify-center mt-auto">
      <div className="text">
        <p className="text-foreground text-md">
          Designed with 💙 by Saravana Raja
        </p>
      </div>
      {/* <div className="social-links flex justify-between gap-4">
        {socialLinks.map((link, index) => {
          return (
            <a
              href={link.link}
              key={index}
              target="_blank"
              className="text-foreground text-sm hover:text-primary"
            >
              {link.name}
            </a>
          );
        })}
      </div> */}
    </div>
  );
};

export default Footer;
