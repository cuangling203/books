import React, { useState } from 'react';
import { Modal, Upload, Table, message, Typography, notification } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import * as XLSX from 'xlsx';
import { bulkCreateUserAPI } from '@/services/api';


const { Dragger } = Upload;
const { Text } = Typography;

interface Props {
    openImport: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const ImportUser: React.FC<Props> = ({ openImport, onClose, onSuccess }) => {
    const [tableData, setTableData] = useState<any[]>([]);
    const [fileName, setFileName] = useState<string | null>(null);

    const props: UploadProps = {
        name: 'file',
        multiple: false,
        accept: '.xls,.xlsx',
        showUploadList: false,
        beforeUpload(file) {
            const isExcel =
                file.type === 'application/vnd.ms-excel' ||
                file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

            if (!isExcel) {
                message.error('Chỉ cho phép file Excel (.xls, .xlsx)');
            }

            return isExcel || Upload.LIST_IGNORE;
        },
        customRequest({ file, onSuccess }) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const data = new Uint8Array(e.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                const json = XLSX.utils.sheet_to_json(sheet, { defval: '' });

                if (json.length === 0) {
                    message.warning('File không có dữ liệu.');
                    return;
                }

                const filteredData = json.map((item: any) => ({
                    fullName: item.fullName || '',
                    email: item.email || '',
                    phone: item.phone || '',
                }));

                setTableData(filteredData);
                setFileName(file.toString);
                message.success('Đọc dữ liệu Excel thành công.');
                onSuccess?.(true);
            };
            reader.readAsArrayBuffer(file as Blob);
        },
    };

    const handleImport = async () => {
        try {
            const defaultPassword = import.meta.env.VITE_USER_CREATE_DEFAULT_PASSWORD || '123456';
            const payload = tableData.map(user => ({
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                password: defaultPassword
            }));

            const res = await bulkCreateUserAPI(payload);
            if (res.data) {
                notification.success({
                    message: "Thông báo ",
                    description: `Thêm thành công = ${res.data.countSuccess}.  Thêm thất bại = ${res.data.countError}`
                })
            }
            onSuccess();
            setTableData([]);
            setFileName(null);
        } catch (error) {
            console.error('Lỗi khi import:', error);
            message.error('Đã xảy ra lỗi khi import người dùng');
        }
    };


    const handleCancel = () => {
        onClose();
        setTableData([]);
        setFileName(null);
    };

    return (
        <Modal
            title="Thêm file người dùng"
            open={openImport}
            onCancel={handleCancel}
            onOk={handleImport}
            okText="Thêm file"
            okButtonProps={{ disabled: tableData.length === 0 }}
            destroyOnClose
        >
            <Dragger {...props}>
                <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                </p>
                <p className="ant-upload-text">Click hoặc kéo thả file Excel vào đây</p>
                <p className="ant-upload-hint">Chỉ hỗ trợ file Excel (.xls, .xlsx)</p>
            </Dragger>

            {fileName && (
                <div style={{ marginTop: 16 }}>

                    <p style={{ marginTop: 8, fontWeight: 500 }}>Dữ liệu upload:</p>
                    <Table
                        dataSource={tableData}
                        columns={[
                            { dataIndex: 'fullName', title: 'Tên hiển thị' },
                            { dataIndex: 'email', title: 'Email' },
                            { dataIndex: 'phone', title: 'Số điện thoại' },
                        ]}
                        pagination={{ pageSize: 5 }}
                        scroll={{ x: true }}
                    />
                </div>
            )}
        </Modal>
    );
};

export default ImportUser;
