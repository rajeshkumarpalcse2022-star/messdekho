import { useEffect, useState } from "react";
import { pgService } from "@/services/pgService";
import { useAuth } from "@/context/AuthContext";

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [pgs, setPGs] = useState([]);
  const [loadingPGs, setLoadingPGs] = useState(true);
  const [loadingError, setLoadingError] = useState("");

  const fetchPGs = async () => {
    try {
      console.log("FETCH START");
      setLoadingPGs(true);
      setLoadingError("");
      const res = await pgService.getMyPGs();
      console.log("API RESPONSE:", res.data);
      setPGs(res.data?.data?.pgs || []);
      console.log("STATE PGS:", pgs);
    } catch (error) {
      const message = error?.message || error?.response?.data?.message || "Failed to load owner PGs";
      console.log(error);
      setLoadingError(message);
      setPGs([]);
    } finally {
      setLoadingPGs(false);
    }
  };

  useEffect(() => {
    fetchPGs();
  }, []);

  return (
    <div>
      {console.log("OWNER COMPONENT RENDER")}
      {console.log("PG STATE:", pgs)}
      {loadingError && <div>{loadingError}</div>}
      {loadingPGs ? (
        <div>Loading PGs...</div>
      ) : (
        Array.isArray(pgs) && pgs.map((pg) => (
          <div key={pg._id}>
            <h1>{pg.title}</h1>
          </div>
        ))
      )}
    </div>
  );
}
