import { useEffect, useState } from "react";
import { useToken } from "@context/AuthProvider/TokenContext";
import { useUser } from "@context/UserProvider/UserProvider";
import { Navigate } from "react-router-dom";
import Loading from "@components/Loading/Loading";

function RoleRoute({ children, allowedRoles = [], allowedPermissions = [] }) {
  const { user, loading: userLoading } = useUser();
  const { getRoles, getPermissions } = useToken();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuth = async () => {
      if (user) {
        const [userRoles, userPermissions] = await Promise.all([
          getRoles(),
          getPermissions(),
        ]);
        setRoles(userRoles);
        setPermissions(userPermissions);
      }
      setLoading(false);
    };
    fetchAuth();
  }, [user, getRoles, getPermissions]);

  if (userLoading || loading) {
    return <Loading />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const hasRole = roles.some((role) => allowedRoles.includes(role));
  const hasPermission =
    allowedPermissions.length > 0 &&
    permissions.some((perm) => allowedPermissions.includes(perm));

  if (!hasRole && !hasPermission) {
    return <Navigate to="/403" replace />;
  }

  return children;
}

export default RoleRoute;
