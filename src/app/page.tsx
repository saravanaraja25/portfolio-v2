import { socialLinks } from "@/lib/constants";
import Image from "next/image";

export default function Home() {
  return (
    <div className="about pt-16">
      <Image
        src="/saravanaraja.jpeg"
        alt="Picture of the author"
        width={150}
        height={150}
        className="grayscale rounded-full mt-5"
      />
      <p className="name text-4xl mt-8 font-bold">
        hey! this is <span className="text-primary">saravana raja</span>
      </p>
      <div className="text-2xl flex mt-5 gap-2 font-semibold">
        {/* <p>i'm a</p>
        <div className="text-primary">
          <TypeWriterEffect />
        </div> */}
        <p>
          software engineer @{" "}
          <a
            href="https://presidio.com"
            target="_blank"
            className="text-primary"
          >
            presidio
          </a>
        </p>
      </div>
      <div className="short-note my-2 py-8 border-foreground-500 border-primary">
        <p className="lowercase text-lg text-justify">
          A tech enthusiast on a journey from being a backbencher in school to
          becoming a software developer, I&apos;ve completed my <b>M.Sc. in Software Systems</b> at
          <b> Kongu Engineering College</b>. I caught the computer bug early,
          transitioning from WordPress sites to full-stack wizardry with AWS,
          JavaScript, and more. When I&apos;m not coding, I&apos;m a web-surfing,
          music-loving, aspiring music producer. 🚀💻🎧
        </p>
        <div className="social-links mt-3 my-3 flex gap-3 items-center">
          <p className="text-lg font-bold p-0 m-0">Social Links: </p>
          {socialLinks.map((link, index) => {
            return (
              <a
                href={link.link}
                key={index}
                target="_blank"
                className="text-foreground text-lg hover:text-primary"
              >
                {link.name}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
