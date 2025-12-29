import { Form, Input, Button, Modal } from 'antd';
import { registerAPI } from '@/services/api';

interface IProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const CreateUserForm: React.FC<IProps> = ({ open, onClose, onSuccess }) => {
    const [form] = Form.useForm();

    const onFinish = async (values: any) => {
        const { fullName, email, password, phone } = values;
        try {
            const res = await registerAPI(fullName, email, password, phone);
            if (res?.statusCode === 201 || res?.statusCode === 200) {
                Modal.success({
                    title: 'Thành công',
                    content: 'Tài khoản đã được tạo!',
                });
                form.resetFields();
                onSuccess();
                onClose();
            } else {
                Modal.error({
                    title: 'Lỗi',
                    content: res?.message || 'Không thể tạo tài khoản!',
                });
            }
        } catch (error: any) {
            Modal.error({
                title: 'Lỗi',
                content: error?.response?.data?.message || 'Đã có lỗi xảy ra!',
            });
        }
    };

    return (
        <Modal
            title="Thêm mới người dùng"
            open={open}
            onCancel={() => {
                form.resetFields();
                onClose();
            }}
            footer={null}
        >
            <Form layout="vertical" onFinish={onFinish} autoComplete="off" form={form}>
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
                            validator: (_, value) =>
                                value && /\s/.test(value)
                                    ? Promise.reject('Mật khẩu không được chứa dấu cách!')
                                    : Promise.resolve(),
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
                        Thêm người dùng
                    </Button>
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default CreateUserForm;
