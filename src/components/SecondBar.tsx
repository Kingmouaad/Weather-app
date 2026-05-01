import { Fragment } from "react/jsx-runtime";
import {Switch} from "./Switch.tsx"
import {Input} from "./Input.tsx"
export default function SecondBar() {
  return (
    <Fragment>
        <div className="flex flex-cols gap-2">
            <div>Name</div>
            <div>date</div>
        </div>
        <div>
            <Input/>
        </div>
        <div className="flex gap-2">
             <div>
                <Switch/>
        </div>
        <div>
            
        

        </div>
        
        </div>
       
      
    </Fragment>
  );
}