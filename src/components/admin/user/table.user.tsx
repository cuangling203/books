import { getUsersAPI } from '@/services/api';
import { dateRangeValidate } from '@/services/helper';
import { PlusOutlined, EditOutlined, ExportOutlined, CloudUploadOutlined, DeleteTwoTone } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { ProTable } from '@ant-design/pro-components';
import { App, Button, Popconfirm, Tag } from 'antd';
import { useRef, useState } from 'react';
import DetailUser from './detail.user';
import CreateUserForm from './create.user';
import ImportUser from './data/import.user';
import { CSVLink } from 'react-csv';
import UpdateUser from './data/update.user';
import { deleteUsersAPI } from '@/services/api';
// import dayjs, { Dayjs } from 'dayjs';


const TableUser = () => {
    const actionRef = useRef<ActionType>();

    const [openViewDetail, setOpenViewDetail] = useState<boolean>(false);
    const [dataViewDetail, setDataViewDetail] = useState<IUserTable | null>(null);
    const [openCreate, setOpenCreate] = useState<boolean>(false);
    const [openImport, setOpenImport] = useState<boolean>(false);

    const [currentDataTable, setCurrentDataTable] = useState<IUserTable[]>([]);

    const [openModalUpdate, setOpenModalUpdate] = useState<boolean>(false);
    const [dataUpdate, setDataUpdate] = useState<IUserTable | null>(null);

    const [isDeleteUser, setIsDeleteUser] = useState<boolean>(false);
    const { message, notification } = App.useApp();

    const handleDeleteUser = async (_id: string) => {
        setIsDeleteUser(true);
        try {
            const res = await deleteUsersAPI(_id);
            if (res?.statusCode === 200) {
                message.success('Xóa người dùng thành công');
                actionRef.current?.reload();
            } else {
                notification.error({
                    message: 'Lỗi',
                    description: res?.message || 'Xóa người dùng thất bại',
                });
            }
        } catch (error: any) {
            notification.error({
                message: 'Lỗi',
                description: error?.response?.data?.message || 'Đã có lỗi xảy ra!',
            });
        } finally {
            setIsDeleteUser(false);
        }
    };


    const columns: ProColumns<IUserTable>[] = [
        {
            dataIndex: 'index',
            valueType: 'indexBorder',
            width: 48,
        },
        {
            title: '_id',
            dataIndex: '_id',
            copyable: true,
            search: false,
            render(dom, entity, index, action, schema) {
                return (
                    <a href='#' onClick={() => {
                        setDataViewDetail(entity);
                        setOpenViewDetail(true);
                    }}>{entity._id}</a>
                )
            },
        },
        {
            title: 'Họ tên',
            dataIndex: 'fullName',
        },
        {
            title: 'Email',
            dataIndex: 'email',
            copyable: true,
        },
        {
            title: 'Quyền',
            dataIndex: 'role',
            render: (_, record) => {
                const color = record.role === 'ADMIN' ? 'green' : 'blue';
                return <Tag color={color}>{record.role}</Tag>;
            },
        },
        {
            title: 'Ngày tạo',
            dataIndex: 'createdAt',
            valueType: 'date',
            sorter: true,
            hideInSearch: true,
            defaultSortOrder: 'descend',
            // render(_, record) {
            //     return (
            //         <>
            //             {dayjs(record.createdAt).format("DD/MM/YYYY")}
            //         </>
            //     )
            // }
        },
        {
            title: 'Ngày tạo',
            dataIndex: 'createdAtRange',
            valueType: 'dateRange',
            hideInTable: true,
        },
        {
            title: 'Thao tác',
            key: 'action',
            valueType: 'option',
            render: (_, record) => [
                <EditOutlined
                    key="edit"
                    style={{ color: '#1677ff', cursor: 'pointer', marginRight: 10 }}
                    onClick={() => {
                        setDataUpdate(record);
                        setOpenModalUpdate(true);
                    }}
                />,
                <Popconfirm
                    placement="leftTop"
                    title={"Xác nhận xóa user"}
                    description={"Bạn có chắc chắn muốn xóa user này ?"}
                    onConfirm={() => handleDeleteUser(record._id)}
                    okText="Xác nhận"
                    cancelText="Hủy"
                    okButtonProps={{ loading: isDeleteUser }}
                >
                    <span style={{ cursor: "pointer", marginLeft: 20 }}>
                        <DeleteTwoTone
                            twoToneColor="#ff4d4f"
                            style={{ cursor: "pointer" }}
                        />
                    </span>

                </Popconfirm>
            ],
        },
    ];

    return (
        <>
            <ProTable<IUserTable, any>
                columns={columns}
                actionRef={actionRef}
                cardBordered
                request={async (params, sort) => {
                    let query = `current=${params.current}&pageSize=${params.pageSize}`;

                    if (params.email) {
                        query += `&email=/${params.email}/i`;
                    }
                    if (params.fullName) {
                        query += `&fullName=/${params.fullName}/i`;
                    }
                    if (params.role) {
                        query += `&role=/${params.role}/i`;
                    }

                    const dateRange = dateRangeValidate(params.createdAtRange);
                    if (dateRange) {
                        query += `&createdAt>=${dateRange[0]}&createdAt<=${dateRange[1]}`;
                    }

                    if (sort?.createdAt) {
                        query += `&sort=${sort.createdAt === 'ascend' ? 'createdAt' : '-createdAt'}`;
                    }

                    const res = await getUsersAPI(query);

                    if (res.data) {
                        setCurrentDataTable(res.data?.result ?? [])
                    }

                    return {
                        data: res.data?.result,
                        success: true,
                        total: res.data?.meta.total,
                    };
                }}
                rowKey="_id"
                pagination={{
                    defaultPageSize: 5,
                    showSizeChanger: true,
                    pageSizeOptions: ['5', '10', '20', '50', '100'],
                    showTotal: (total, range) =>
                        `${range[0]}-${range[1]} trong tổng ${total} người dùng`,
                }}
                headerTitle="Danh sách người dùng"
                toolBarRender={() => [
                    <Button
                        key="import"
                        icon={<CloudUploadOutlined />}
                        type="primary"
                        onClick={() => setOpenImport(true)}
                    >
                        Thêm file
                    </Button>,
                    <Button
                        key="button"
                        icon={<ExportOutlined />}
                        type="primary"
                    >
                        <CSVLink
                            data={currentDataTable}
                            filename='export-user.csv'
                        >
                            Xuất file
                        </CSVLink>
                    </Button>,
                    <Button
                        key="button"
                        icon={<PlusOutlined />}
                        onClick={() => setOpenCreate(true)}
                        type="primary"
                    >
                        Thêm mới
                    </Button>,

                ]}
            />

            <CreateUserForm
                open={openCreate}
                onClose={() => setOpenCreate(false)}
                onSuccess={() => actionRef.current?.reload()}
            />


            <DetailUser
                openViewDetail={openViewDetail}
                setOpenViewDetail={setOpenViewDetail}
                dataViewDetail={dataViewDetail}
                setDataViewDetail={setDataViewDetail}
            />

            <ImportUser
                openImport={openImport}
                onClose={() => setOpenImport(false)}
                onSuccess={() => {
                    setOpenImport(false);
                    actionRef.current?.reload();
                }}
            />

            <UpdateUser
                openModalUpdate={openModalUpdate}
                setOpenModalUpdate={setOpenModalUpdate}
                refreshTable={() => actionRef.current?.reload()}
                setDataUpdate={setDataUpdate}
                dataUpdate={dataUpdate}
            />
        </>
    );
};

export default TableUser;
