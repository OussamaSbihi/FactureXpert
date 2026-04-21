import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { auth, db } from "../services/firebaseService";
import { onAuthStateChanged } from "firebase/auth";
import { ref, get } from "firebase/database";

function AgentRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [isAgent, setIsAgent] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const snapshot = await get(ref(db, "users/" + user.uid));

        if (snapshot.exists() && snapshot.val().role === "agent") {
          setIsAgent(true);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <p>Loading...</p>;

  return isAgent ? children : <Navigate to="/" />;
}

export default AgentRoute;