import { useContext } from "react";
import MiradorContext from "../../context/mirador/MiradorProvaider";

const useMirador = () => {
  return useContext(MiradorContext);
}

export default useMirador;
