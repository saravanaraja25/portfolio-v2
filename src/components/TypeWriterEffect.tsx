"use client";
import React from "react";
import Typewriter from "typewriter-effect";

const TypeWriterEffect = () => {
  return (
    <Typewriter
      options={{
        loop: true,
      }}
      onInit={(typewriter) => {
        typewriter
          .typeString("software engineer")
          .pauseFor(1000)
          .deleteAll()
          .typeString("freelancer")
          .pauseFor(1000)
          .deleteAll()
          .typeString("music producer")
          .pauseFor(1000)
          .deleteAll()
          .start();
      }}
    />
  );
};

export default TypeWriterEffect;
