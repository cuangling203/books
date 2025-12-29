import { FORMATE_DATE_VN } from '@/services/helper';
import { Modal, Descriptions, Tag, Avatar } from 'antd';
import dayjs from 'dayjs';
import React from 'react';

interface IProps {
    openViewDetail: boolean;
    setOpenViewDetail: (v: boolean) => void;
    dataViewDetail: IUserTable | null;
    setDataViewDetail: (v: IUserTable | null) => void;
}

const DetailUser: React.FC<IProps> = ({
    openViewDetail,
    setOpenViewDetail,
    dataViewDetail,
    setDataViewDetail
}) => {
    const avatarURL = `${import.meta.env.VITE_BACKEND_URL}/images/avatar/${dataViewDetail?.avatar}`

    const onClose = () => {
        setOpenViewDetail(false);
        setDataViewDetail(null);
    };

    return (
        <Modal
            title="Chi tiết người dùng"
            open={openViewDetail}
            onCancel={onClose}
            footer={null}
        >
            {dataViewDetail ? (
                <Descriptions bordered column={1}>
                    <Descriptions.Item label="Họ tên">{dataViewDetail.fullName}</Descriptions.Item>
                    <Descriptions.Item label="Email">{dataViewDetail.email}</Descriptions.Item>
                    <Descriptions.Item label="Số điện thoại">{dataViewDetail.phone}</Descriptions.Item>
                    <Descriptions.Item label="Quyền">
                        <Tag color={dataViewDetail.role === 'ADMIN' ? 'green' : 'blue'}>
                            {dataViewDetail.role}
                        </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Avatar">
                        <Avatar size={40} src={avatarURL}></Avatar>
                    </Descriptions.Item>
                    <Descriptions.Item label="Ngày tạo">
                        {dayjs(dataViewDetail?.createdAt).format(FORMATE_DATE_VN)}
                    </Descriptions.Item>
                    <Descriptions.Item label="ID">{dataViewDetail._id}</Descriptions.Item>
                </Descriptions>
            ) : (
                <p>Không có dữ liệu</p>
            )}
        </Modal>
    );
};

export default DetailUser;
