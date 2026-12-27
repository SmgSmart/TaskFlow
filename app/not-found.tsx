import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-apple-bg px-4 text-center dark:bg-black">
      <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-apple-label dark:text-[#F5F5F7]">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-sm text-[14px] text-apple-secondary dark:text-[#98989D]">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-[10px] bg-apple-blue px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-apple-blue-hover focus:outline-none focus:ring-2 focus:ring-apple-blue focus:ring-offset-2"
      >
        Back to TaskFlow
      </Link>
    </div>
  );
}
