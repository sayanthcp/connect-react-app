import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import ProviderSidebar from "./Sidebar/ProviderSidebar";
import secureLocalStorage from "react-secure-storage";
import { useDispatch } from "react-redux";
import { setMasterId } from "@/redux/store/warehouseOptionsSlice";
import SeekerSidebar from "./Sidebar/SeekerSidebar";
import AdminSidebar from "./Sidebar/AdminSidebar";

const W_EXPANDED = "256px";
const W_COLLAPSED = "80px";
const NAVBAR_HEIGHT = "84px";
const MOBILE_BREAKPOINT = 768;

const MainLayout = () => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined"
      ? window.innerWidth < MOBILE_BREAKPOINT
      : false
  );

  const location = useLocation();
  const dispatch = useDispatch();

  // Update mobile mode on resize
  useEffect(() => {
    const handleResize = () => {
      const mobileNow = window.innerWidth < MOBILE_BREAKPOINT;
      setIsMobile(mobileNow);

      if (mobileNow) {
        setIsExpanded(false);
        setIsSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  /* Clear master ID when leaving */
  useEffect(() => {
    if (!location.pathname.includes("/addwarehouse")) {
      secureLocalStorage.removeItem("warehouseMasterId");
      dispatch(setMasterId(""));
    }
  }, [location.pathname]);

  /* Toggle from navbar */
  const toggleExpand = () => {
    if (isMobile) {
      setIsSidebarOpen((prev) => !prev);
      return;
    }
    setIsExpanded((prev) => !prev);
  };

  const closeSidebar = () => {
    if (isMobile) setIsSidebarOpen(false);
  };
  // Read user details
  const userStatus = secureLocalStorage.getItem("userStatus");
  const userType = secureLocalStorage.getItem("keycloakUserType");

  // ❗ Block userStatus 1 or 2 (half-registered users)
  if (userStatus == "1" || userStatus == "2") {
    return <Navigate to="/register" replace />;
  }

  // Allowed routes
  const providerAllowed = [
    "/home",
    "/providerprofile",
    "/addwarehouse",
    "/warehouseslist",
    "/warehousesdetails",
  ];

  const seekerAllowed = [
    "/home",
    "/seekerprofile",
    "/searchwarehouses",
    "/warehousesdetails",
  ];

  const path = location.pathname;

  // Protect routes
  if (userType === "PROVIDER" && !providerAllowed.includes(path)) {
    return <Navigate to="/home" replace />;
  }

  if (userType === "SEEKER" && !seekerAllowed.includes(path)) {
    return <Navigate to="/home" replace />;
  }

  return (
    <>
      <Navbar
        isSidebarExpanded={!isMobile && isExpanded}
        toggleSidebar={toggleExpand}
        isMobile={isMobile}
      />

      {userType === "PROVIDER" ? (
        <ProviderSidebar
          isExpanded={isMobile ? isSidebarOpen : isExpanded}
          isMobile={isMobile}
          closeSidebar={closeSidebar}
          activePath={location.pathname}
        />
      ) : userType === "SEEKER" ? (
        <SeekerSidebar
          isExpanded={isMobile ? isSidebarOpen : isExpanded}
          isMobile={isMobile}
          closeSidebar={closeSidebar}
          activePath={location.pathname}
        />
      ) : (
        <AdminSidebar
          isExpanded={isMobile ? isSidebarOpen : isExpanded}
          isMobile={isMobile}
          closeSidebar={closeSidebar}
          activePath={location.pathname}
        />
      )}

      {/* BACKDROP (mobile only) */}
      {isMobile && isSidebarOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 bg-black/40 z-30"
        />
      )}

      <div
        className="flex flex-col min-h-screen bg-gray-50 transition-[margin-left]"
        style={{
          marginLeft: isMobile ? 0 : isExpanded ? W_EXPANDED : W_COLLAPSED,
        }}
      >
        <main
          className="flex-grow p-10 overflow-y-auto"
          style={{ paddingTop: NAVBAR_HEIGHT }}
        >
          <Outlet />
        </main>
      </div>
    </>
  );
};

export default MainLayout;