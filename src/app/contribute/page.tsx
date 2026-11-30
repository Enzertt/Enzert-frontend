import ContributeArchive from "@/components/ContributeArchive";
import RequireAuth from "@/components/RequireAuth";

export default function ContributePage() {
  return (
    <RequireAuth>
      <ContributeArchive />
    </RequireAuth>
  );
}
