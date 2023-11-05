import { socialLinks } from "@/lib/constants";
import Image from "next/image";

export default function Home() {
  return (
    <div className="about pt-5">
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
      <div className="short-note py-4 border-foreground-500 border-primary">
        <p className="lowercase text-lg text-justify">
          A tech enthusiast on a journey from being a backbencher in school to
          becoming a software developer, I&apos;ve completed my{" "}
          <b>M.Sc. in Software Systems</b> at
          <b> Kongu Engineering College</b>. I caught the computer bug early,
          transitioning from WordPress sites to full-stack wizardry with AWS,
          JavaScript, and more. When I&apos;m not coding, I&apos;m a
          web-surfing, music-loving, aspiring music producer. 🚀💻🎧
        </p>
        <div className="lowercase my-5 text-lg text-justify">
          <p>
            here are a few technologies i&apos;ve been working with recently:
          </p>
          <div className="grid grid-cols-2 max-w-xl gap-2">
            <ul className="list-disc my-2 list-inside">
              <li>javascript</li>
              <li>typescript</li>
              <li>react</li>
              <li>next.js</li>
              <li>node.js</li>
              <li>angular</li>
            </ul>
            <ul className="list-disc my-2 list-inside">
              <li>open ai</li>
              <li>amazon web services</li>
              <li>mysql</li>
              <li>tailwind css</li>
              <li>bootstrap</li>
              <li>scss/sass</li>
            </ul>
          </div>
        </div>
        <div className="social-links my-4 flex gap-3 items-center">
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
