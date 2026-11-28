import { useEffect, useState } from "react";
import { getCropReference } from "../api/services/cropService";

/** Reference yield/cost per acre for all crops: [] until loaded. */
export default function useCropReference() {
  const [ref, setRef] = useState([]);
  useEffect(() => {
    let active = true;
    getCropReference().then((r) => { if (active) setRef(r); }).catch(() => {});
    return () => { active = false; };
  }, []);
  return ref;
}
