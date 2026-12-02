
import { Navigate, Outlet } from 'react-router-dom';

interface Props {
    allowedRoles: string[];
}

function RoleProtectedRoute({ allowedRoles }: Props) {
    const token = localStorage.getItem('admin_token');
    const user = JSON.parse(
        localStorage.getItem('admin_user') || 'null'
    );

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

export default RoleProtectedRoute;
