import { NavLink, Outlet } from "react-router";
import { MoonStar,House ,Calendar,Map,Settings, LogOut } from "lucide-react";
export default function ParentLayout() {
  return (
    <div className=" flex flex-1 gap-6  size-full ">
      <nav className="w-14 h-full bg-[#181818] rounded-2xl flex flex-col items-center justify-between py-4 gap-4">
        <div>
          <NavLink to="/"><MoonStar size={36} color="#ffffff" strokeWidth={3} /></NavLink>
        </div>
      <div className="flex flex-col gap-6 items-center  " >
        <NavLink to="/"><House size={25} color="#ffffff" strokeWidth={1.5} /></NavLink>
        <NavLink to="/calender"><Calendar size={25} color="#ffffff" strokeWidth={1.5} /></NavLink>
        <NavLink to="/map"><Map size={25} color="#ffffff" strokeWidth={1.5} /></NavLink>
        <NavLink to="/settings"><Settings size={25} color="#ffffff" strokeWidth={1.5} /></NavLink>
      </div>
        <div>
          <button><LogOut size={25} color="#ffffff" strokeWidth={1.5} /></button>
        </div>
      </nav>
      <div className="flex-1 bg-red-600">
        <Outlet />
      </div>
    </div>
  );
}
