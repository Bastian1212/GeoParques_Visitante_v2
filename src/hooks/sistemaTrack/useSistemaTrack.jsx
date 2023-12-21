import { useContext } from "react";
import SistemaTrackContext from "../../context/sistemaTrack/SistemaTrackProvaider";

const useSistemaTrack = () => {
    return useContext(SistemaTrackContext);
}

export default useSistemaTrack;