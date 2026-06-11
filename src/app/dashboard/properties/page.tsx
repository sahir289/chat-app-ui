import PropertiesPageContent from "@/components/PropertiesPageContent";
import { RequireModuleAccess } from "@/components/shared/RequireModuleAccess";

export default function PropertiesPage() {
  return (
    <RequireModuleAccess module="properties">
      <PropertiesPageContent />
    </RequireModuleAccess>
  );
}
