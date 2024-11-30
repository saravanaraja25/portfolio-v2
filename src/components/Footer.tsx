import { SocialLinks } from "@/constants/social-links";

export const Footer = () => {
  return (
    <div className="fixed bottom-0 left-0 right-0 backdrop-blur-md">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 xl:px-0">
        <div className="h-[60px] border-t border-foreground-500 border-primary flex items-center justify-center sm:justify-between">
          <div className="text sm:block hidden">
            <p className="text-foreground text-md">
              Designed with 💙 by Saravana Raja
            </p>
          </div>
          <div className="social-links flex justify-between gap-4">
            {SocialLinks.map((link, index) => (
              <a
                href={link.url}
                key={index}
                target="_blank"
                className="text-foreground text-sm hover:text-primary"
              >
                {link.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
