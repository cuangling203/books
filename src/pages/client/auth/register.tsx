import { Form, Input, Button, Typography, App } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import '@/styles/register.scss';
import { registerAPI } from '@/services/api';

const { Title } = Typography;

const RegisterPage = () => {
    const { message } = App.useApp();
    const navigate = useNavigate();

    const onFinish = async (values: any) => {
        const { fullName, email, password, phone } = values;

        try {
            const res = await registerAPI(fullName, email, password, phone);

            if (res?.statusCode === 201 || res?.statusCode === 200) {
                message.success('Đăng ký tài khoản thành công!');
                setTimeout(() => {
                    navigate('/login');
                }, 1000);
            } else {
                if (res?.message?.includes('email')) {
                    message.error('Email đã tồn tại!');
                } else {
                    message.error(res.message || 'Đăng ký thất bại!');
                }
            }
        } catch (error: any) {
            message.error(error?.response?.data?.message || 'Đã có lỗi xảy ra!');
        }
    };

    return (
        <div className="register-container">
            <div className="register-card">
                <Title level={2} className="register-title">Đăng Ký Tài Khoản</Title>

                <Form layout="vertical" onFinish={onFinish} autoComplete="off">
                    <Form.Item
                        label="Họ tên"
                        name="fullName"
                        rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
                    >
                        <Input placeholder="Nhập họ và tên" />
                    </Form.Item>

                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            { required: true, message: 'Vui lòng nhập email!' },
                            { type: 'email', message: 'Email không hợp lệ!' },
                        ]}
                    >
                        <Input placeholder="Nhập email" />
                    </Form.Item>

                    <Form.Item
                        label="Mật khẩu"
                        name="password"
                        rules={[
                            { required: true, message: 'Vui lòng nhập mật khẩu!' },
                            {
                                validator: (_, value) => {
                                    if (!value) return Promise.resolve();

                                    // Không chứa khoảng trắng
                                    if (/\s/.test(value)) {
                                        return Promise.reject('Mật khẩu không được chứa dấu cách!');
                                    }

                                    // Không chứa ký tự đặc biệt
                                    if (!/^[A-Za-z0-9]+$/.test(value)) {
                                        return Promise.reject('Mật khẩu không được chứa ký tự đặc biệt!');
                                    }

                                    return Promise.resolve();
                                },
                            },
                        ]}
                    >
                        <Input.Password placeholder="Nhập mật khẩu" />
                    </Form.Item>

                    <Form.Item
                        label="Số điện thoại"
                        name="phone"
                        rules={[
                            { required: true, message: 'Vui lòng nhập số điện thoại!' },
                            {
                                pattern: /^\d{10}$/,
                                message: 'Số điện thoại phải là 10 chữ số!',
                            },
                        ]}
                    >
                        <Input placeholder="Nhập số điện thoại" maxLength={10} />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>
                            Đăng ký
                        </Button>
                    </Form.Item>
                </Form>

                <div className="register-divider">Hoặc</div>

                <div className="register-footer">
                    Đã có tài khoản? <Link to="/login">Đăng Nhập</Link>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
