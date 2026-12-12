
import { Routes, Route } from "react-router-dom";
import WorkspaceSelect from "./pages/WorkspaceSelect";
import WorkspaceAccess from "./pages/WorkspaceAccess";
import PersonalDashboard from "./pages/PersonalDashboard";
import BusinessDashboard from "./pages/BusinessDashboard";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<WorkspaceSelect />} />
      <Route path="/access" element={<WorkspaceAccess />} />
      <Route path="/personal" element={<PersonalDashboard />} />
      <Route path="/business" element={<BusinessDashboard />} />
    </Routes>
  );
}
