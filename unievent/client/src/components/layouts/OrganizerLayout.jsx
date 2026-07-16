import { Outlet } from "react-router-dom";
import OrganizerSidebar from "./OrganizerSidebar";

/**
 * Layout route for all /organizer/* pages - persistent sidebar + content area.
 */
const OrganizerLayout = () => {
  return (
    <div className="flex min-h-screen bg-surface sm:flex-row flex-col">
      <OrganizerSidebar />
      <main className="flex-1 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
};

export default OrganizerLayout;
