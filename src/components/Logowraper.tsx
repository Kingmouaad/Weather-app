export default function LogoWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="hover:bg-[#2f2f2f] transition-all transition-linear   scale-[1.1] duration-300 rounded-[50%] p-1 active:bg-[#2f2f2f] active:scale-[1]">
      {children}
    </div>
  );
}
