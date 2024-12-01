import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Experiences } from "@/constants/experiences";
import { Briefcase } from "lucide-react";
import React from "react";

const Experience = () => {
  return (
    <div className="container min-h-[calc(100vh-132px)] pt-5">
      <h1 className="text-2xl font-bold">Work Experience 💼</h1>
      <Accordion
        type="single"
        collapsible
        defaultValue="presidio"
        className="w-full mt-5"
      >
        {Experiences.map((experience) => (
          <AccordionItem
            key={experience.id}
            value={experience.id}
            className="border-b pb-2 border-accent"
          >
            <AccordionTrigger className="hover:no-underline active:bg-muted-foreground/50 transition-colors py-6 px-3 rounded-lg">
              <div className="flex items-center space-x-4 text-left">
                <div>
                  <h3 className="font-semibold text-xl">
                    {experience.company}
                  </h3>
                  <p className="pt-2 text-md text-muted-foreground">
                    {experience.period}
                  </p>
                  <p className="pt-2 text-md text-muted-foreground">
                    {experience.location}
                  </p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-6">
              <div className="space-y-6">
                {experience.roles.map((role, index) => (
                  <div
                    key={index}
                    className="border-l-2 border-primary pl-4 ml-2"
                  >
                    <h4 className="font-semibold flex items-center text-lg">
                      <Briefcase className="h-4 w-4 mr-2 text-primary" />
                      {role.title}
                    </h4>
                    <p className="text-md text-muted-foreground mb-2">
                      {role.period}
                    </p>
                    <div className="mb-2">
                      <h5 className="font-medium mb-1">
                        Key Responsibilities:
                      </h5>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        {role.responsibilities.map((resp, respIndex) => (
                          <li key={respIndex}>{resp}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};

export default Experience;
