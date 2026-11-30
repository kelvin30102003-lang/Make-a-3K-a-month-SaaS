import LoadingSpinner from "@/components/loading-spinner";

export default function Loading() {
  return <main className="site-loading-screen" aria-busy="true"><LoadingSpinner label="Loading Supacraft" /></main>;
}
