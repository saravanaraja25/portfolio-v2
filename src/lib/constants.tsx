import { Linkedin, Instagram, Github, Facebook } from "lucide-react";

export const socialLinks = [
  {
    name: <Instagram />,
    link: "https://www.instagram.com/saravanarajapp/",
  },
  {
    name: <Linkedin />,
    link: "https://www.linkedin.com/in/saravanaraja25/",
  },
  {
    name: <Github />,
    link: "https://github.com/saravanaraja25",
  },
  {
    name: <Facebook />,
    link: "https://www.facebook.com/saravanaraja25",
  },
];

export const skills: any = {
  languages: {
    name: "Programming Languages",
    skills: ["JavaScript", "TypeScript", "Java", "PHP"],
  },
  backend: {
    name: "Backend Development",
    skills: ["Node.js", "Express.js", "Serverless Framework","Spring Boot", "Laravel", "Wordpress(Plugin + Theme Development)"],
  },
  frontend: {
    name: "Frontend Development",
    skills: ["React", "Next.js", "Angular", "jQuery", "HTML", "CSS", "SCSS", "Tailwind CSS", "Bootstrap", "Chakra UI"],
  },
  databases: {
    name: "Databases",
    skills: ["MySQL", "MongoDB"],
  },
  cloud: {
    name: "Cloud",
    skills: ["AWS"],
  },
}