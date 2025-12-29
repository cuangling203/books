import { Button, Result } from "antd";
import { useCurrentApp } from "components/context/app.context";
import { Link, useLocation, useNavigate } from "react-router-dom";

interface IProps {
    children: React.ReactNode;
}

const ProtectedRoute = (props: IProps) => {
    const { isAuthenticated, user } = useCurrentApp();
    const location = useLocation();
    const navigate = useNavigate();

    // Chưa đăng nhập
    if (isAuthenticated === false) {
        return (
            <Result
                status="404"
                title="Bạn chưa đăng nhập!"
                subTitle="Bạn cần phải đăng nhập để sử dụng tính năng này"
                extra={<Button type="primary">
                    <Link to="/login">Đăng nhập</Link>
                </Button>}
            />
        );
    }

    const isAdminRoute = location.pathname.includes("admin");

    // Có đăng nhập nhưng không có quyền admin
    if (isAuthenticated === true && isAdminRoute === true) {
        const role = user?.role;
        if (role === "USER") {
            return (
                <Result
                    status="403"
                    title="Chú ý!"
                    subTitle="Bạn không có quyền truy cập trang này."
                    extra={<Button type="primary" onClick={() => navigate("/")}>Trang chủ</Button>}
                />
            );
        }
    }

    return <>{props.children}</>;
};

export default ProtectedRoute;
