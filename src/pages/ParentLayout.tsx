import { NavLink, Outlet } from "react-router";
import { MoonStar, House, Calendar, Map, Settings, LogOut } from "lucide-react";
import LogoWrapper from "../components/Logowraper";
export default function ParentLayout() {
  return (
    <div className=" flex flex-1 gap-6  size-full ">
      <nav className="w-14 h-full bg-[#181818] rounded-2xl flex flex-col items-center justify-between py-4 gap-4">
        <div>
          <NavLink to="/">
            <LogoWrapper>
              <MoonStar size={36} color="#ffffff" strokeWidth={3} />
            </LogoWrapper>
          </NavLink>
        </div>
        <div className="flex flex-col gap-6 items-center  ">
          <NavLink
            to="/"
            className={({ isActive, isPending }) => {
              return (
                (isPending ? "bg-[#000000]" : isActive ? "bg-[#2f2f2f]" : "") +
                " cursor-pointer rounded-full"
              );
            }}
          >
            <LogoWrapper>
              <House size={25} color="#ffffff" strokeWidth={1.5} />
            </LogoWrapper>
          </NavLink>
          <NavLink
            to="/calender"
            className={({ isActive, isPending }) => {
              return (
                (isPending ? "bg-[#000000]" : isActive ? "bg-[#2f2f2f]" : "") +
                " cursor-pointer rounded-full"
              );
            }}
          >
            <LogoWrapper>
              <Calendar size={25} color="#ffffff" strokeWidth={1.5} />
            </LogoWrapper>
          </NavLink>
          <NavLink
            to="/map"
            className={({ isActive, isPending }) => {
              return (
                (isPending ? "bg-[#000000]" : isActive ? "bg-[#2f2f2f]" : "") +
                " cursor-pointer rounded-full"
              );
            }}
          >
            <LogoWrapper>
              <Map size={25} color="#ffffff" strokeWidth={1.5} />
            </LogoWrapper>
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive, isPending }) => {
              return (
                (isPending ? "bg-[#000000]" : isActive ? "bg-[#2f2f2f]" : "") +
                " cursor-pointer rounded-full"
              );
            }}
          >
            <LogoWrapper>
              <Settings size={25} color="#ffffff" strokeWidth={1.5} />
            </LogoWrapper>
          </NavLink>
        </div>
        <div>
          <button className=" cursor-pointer">
            <LogoWrapper>
              <LogOut size={25} color="#ffffff" strokeWidth={1.5} />
            </LogoWrapper>
          </button>
        </div>
      </nav>
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}
