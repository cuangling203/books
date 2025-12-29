import { Form, Input, Button, Typography, App } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { loginAPI } from '@/services/api';
import '@/styles/login.scss';
import { useCurrentApp } from '@/components/context/app.context';


const { Title } = Typography;

const LoginPage = () => {
    const { message } = App.useApp();
    const navigate = useNavigate();
    const { setIsAuthenticated, setUser } = useCurrentApp();

    const onFinish = async (values: any) => {
        try {
            const res = await loginAPI(values.email, values.password);
            if (res?.data) {
                localStorage.setItem('access_token', res.data.access_token);
                setIsAuthenticated(true);
                setUser(res.data.user)
                message.success("Đăng nhập thành công!");
                navigate('/');
            } else {
                message.error(res?.message || "Đăng nhập thất bại!");
            }
        } catch (err) {
            message.error("Tài khoản hoặc mật khẩu không đúng!");
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <Title level={2} className="login-title">Đăng Nhập</Title>

                <Form layout="vertical" onFinish={onFinish} autoComplete="off">
                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[{ required: true, message: 'Vui lòng nhập email!' }]}
                    >
                        <Input placeholder="Nhập email" />
                    </Form.Item>

                    <Form.Item
                        label="Mật khẩu"
                        name="password"
                        rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
                    >
                        <Input.Password placeholder="Nhập mật khẩu" />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>
                            Đăng nhập
                        </Button>
                    </Form.Item>
                </Form>

                <div className="login-divider">Hoặc</div>

                <div className="login-footer">
                    Chưa có tài khoản? <Link to="/register">Đăng Ký</Link>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
