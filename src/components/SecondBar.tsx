import { Fragment } from "react/jsx-runtime";
import { Switch } from "./Switch.tsx";
import { Input } from "./Input.tsx";
interface SecondBarProps {
  unitOfTemperature: boolean;
  onToggleUnit: () => void;
}
export default function SecondBar({
  unitOfTemperature,
  onToggleUnit,
}: SecondBarProps) {
  return (
    <Fragment>
      <div className="flex flex-col gap-2 ">
        <div className="text-2xl italic">Name</div>
        <div className="">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </div>
      </div>
      <div>
        <Input />
      </div>
      <div className="flex gap-2">
        <div>
          <Switch
            unitOfTemperature={unitOfTemperature}
            onToggleUnit={onToggleUnit}
          />
        </div>
        <div>photo</div>
      </div>
    </Fragment>
  );
}
