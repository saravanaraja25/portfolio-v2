import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { skills } from "@/lib/constants";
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
        <p className="text-lg text-justify">
          A tech enthusiast on a journey from being a backbencher in school to
          becoming a software developer, I&apos;ve completed my{" "}
          <b>M.Sc. in Software Systems</b> at
          <b> Kongu Engineering College</b>. I caught the computer bug early,
          transitioning from WordPress sites to full-stack wizardry with AWS,
          JavaScript, and more. When I&apos;m not coding, I&apos;m a
          web-surfing, music-loving, aspiring music producer. 🚀💻🎧
        </p>
{/*         <p className="text-lg text-justify pt-4">
          <a
            href="https://drive.google.com/file/d/1wMIeHn1Y5_KJN6l5NzB4bG0w9eXfm_mb/view?usp=sharing"
            target="_blank"
          >
            <Button className="text-white">View Resume</Button>
          </a>
        </p> */}
      </div>
      <div className="pb-5 text-lg ">
        {/* skills */}
        <p className="text-2xl pb-2 font-semibold">
          Skills <span className="text-primary">🛠</span>
        </p>
        {Object.keys(skills).map((key, index) => {
          return (
            <div key={index}>
              <p className="text-lg font-semibold py-2 p-0 m-0">
                {skills[key].name}:{" "}
              </p>
              <ul className="list-disc list-inside">
                {skills[key].skills.map((skill: any, index: number) => {
                  return (
                    <Badge
                      key={index}
                      variant={"secondary"}
                      className="inline-block mr-2 text-sm cursor-pointer mb-2"
                    >
                      {skill}
                    </Badge>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
