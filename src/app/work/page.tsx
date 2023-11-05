import Link from "next/link";

function ComingSoonPage() {
  return (
    <div className="container">
      <div className="h-[calc(100vh-132px)] flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg border dark:bg-gray-900 shadow-lg text-center">
          <h1 className="text-4xl font-semibold text-primary">coming soon</h1>
          <p className="text-lg text-gray-700 dark:text-gray-300">
            working on something awesome!
          </p>
          <p className="mt-4 text-gray-500 dark:text-gray-400">
            stay tuned and check back in a while.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block px-4 py-2 bg-primary text-white rounded-md"
          >
            go back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ComingSoonPage;
