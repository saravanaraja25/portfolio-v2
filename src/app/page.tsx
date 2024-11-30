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
          Hi! I&apos;m a software developer with an M.Sc. in Software Systems
          from Kongu Engineering College. I started my tech journey from the
          back of the classroom, where I first discovered my love for computers.
          What began with building WordPress websites has grown into working
          with JavaScript, AWS, and full-stack development. When I&apos;m not
          coding, I explore music production and spend time discovering new
          things on the web. I believe in keeping things simple and learning
          something new every day. 🚀💻🎧
        </p>
      </div>
      <Skillset />
    </div>
  );
}
