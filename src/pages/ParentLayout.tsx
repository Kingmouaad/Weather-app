import { NavLink, Outlet } from "react-router";
import { MoonStar, House, Calendar, Map, LogOut } from "lucide-react";
import LogoWrapper from "../components/Logowraper";
export default function ParentLayout() {
  return (
    <div className="flex flex-col md:flex-row flex-1 gap-6 size-full">
      <nav className="w-full md:w-14 h-16 md:h-full bg-[#181818] rounded-2xl flex flex-row md:flex-col items-center justify-between px-4 md:px-0 md:py-4 gap-4 order-last md:order-first">
        <div className="hidden md:block">
          <NavLink to="/">
            <LogoWrapper>
              <MoonStar size={36} color="#ffffff" strokeWidth={3} />
            </LogoWrapper>
          </NavLink>
        </div>
        <div className="flex flex-row md:flex-col gap-6 items-center justify-center flex-1 md:flex-none">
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
        </div>
        <div className="hidden md:block">
          <button className=" cursor-pointer">
            <LogoWrapper>
              <LogOut size={25} color="#ffffff" strokeWidth={1.5} />
            </LogoWrapper>
          </button>
        </div>
      </nav>
      <div className="flex-1 overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
