import React from "react";
import { Skills } from "@/constants/skills";
import { Badge } from "@/components/ui/badge";

const Skillset = () => {
  return (
    <div className="pb-5 text-lg ">
      <p className="text-2xl pb-2 font-semibold">
        Skills <span className="text-primary">🛠</span>
      </p>
      {Skills.map((skill, index) => (
        <>
          <p key={index} className="text-md font-semibold py-2 p-0 m-0">
            {skill.name}
          </p>
          <ul className="list-disc list-inside">
            {skill.technologies.map((skill, index) => (
              <Badge
                key={index}
                variant={"secondary"}
                className="inline-block mr-2 text-sm cursor-pointer mb-2"
              >
                {skill}
              </Badge>
            ))}
          </ul>
        </>
      ))}
    </div>
  );
};

export default Skillset;
