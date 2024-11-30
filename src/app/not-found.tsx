import React from "react";
import Link from "next/link";

const notFound = () => {
  return (
    <div className="container min-h-[calc(100vh-132px)] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-semibold">404 - Page Not Found</h1>
        <Link href="/" className="text-primary">
          Go back home
        </Link>
      </div>
    </div>
  );
};

export default notFound;
