import Skillset from "@/components/Skillset";
import Image from "next/image";

export default function Home() {
  return (
    <div>
      <Image
        src="/saravanaraja.jpeg"
        alt="Picture of the author"
        width={150}
        height={150}
        className="rounded-full mt-5"
      />
      <p className="name text-4xl mt-8 font-bold">
        Hey! This is <span className="text-primary">Saravana Raja</span>
      </p>
      <div className="text-2xl flex mt-5 gap-2 font-semibold">
        <p>
          Software Engineer @{" "}
          <a
            href="https://presidio.com"
            target="_blank"
            className="text-primary"
          >
            Presidio
          </a>
        </p>
      </div>
      <div className="short-note py-5 border-foreground-500 border-primary">
        <p className="text-2xl pb-2 font-semibold">
          About me <span className="text-primary">👨‍💻</span>
        </p>
        <p className="text-md text-justify">
          A tech enthusiast on a journey from being a backbencher in school to
          becoming a software developer, I&apos;ve completed my{" "}
          <b>M.Sc. in Software Systems</b> at
          <b> Kongu Engineering College</b>. I caught the computer bug early,
          transitioning from WordPress sites to full-stack wizardry with AWS,
          JavaScript, and more. When I&apos;m not coding, I&apos;m a
          web-surfing, music-loving, aspiring music producer. 🚀💻🎧
        </p>
      </div>
      <Skillset />
    </div>
  );
}
