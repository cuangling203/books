import { FORMATE_DATE_VN } from "@/services/helper";
import { Badge, Descriptions, Divider, Drawer, GetProp, Upload, Image } from "antd";
import { UploadFile, UploadProps } from "antd/lib";
import { CloudUploadOutlined } from '@ant-design/icons';
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { v4 as uuidv4 } from 'uuid';


type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

interface IProps {
    openViewDetail: boolean;
    setOpenViewDetail: (v: boolean) => void;
    dataViewDetail: IBookTable | null;
    setDataViewDetail: (v: IBookTable | null) => void;
}

const DetailBook = (props: IProps) => {
    const {
        openViewDetail, setOpenViewDetail,
        dataViewDetail, setDataViewDetail
    } = props;

    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewImage, setPreviewImage] = useState('');
    const [previewTitle, setPreviewTitle] = useState('');

    const [fileList, setFileList] = useState<UploadFile[]>([]);

    useEffect(() => {
        if (dataViewDetail) {
            let imgThumbnail: UploadFile = {
                uid: `${dataViewDetail._id}_thumbnail`,
                name: dataViewDetail.thumbnail || '',
                status: 'done',
                url: dataViewDetail.thumbnail ? `${import.meta.env.VITE_BACKEND_URL}/images/book/${dataViewDetail.thumbnail}` : '',
            };
            let imgSlider: UploadFile[] = [];
            if (dataViewDetail.slider && dataViewDetail.slider.length > 0) {
                imgSlider = dataViewDetail.slider.map((item, index) => ({
                    uid: `${dataViewDetail._id}_slider_${index}`,
                    name: item,
                    status: 'done',
                    url: `${import.meta.env.VITE_BACKEND_URL}/images/book/${item}`,
                }));
            }
            setFileList(dataViewDetail.thumbnail ? [imgThumbnail, ...imgSlider] : imgSlider);
            console.log('FileList:', [imgThumbnail, ...imgSlider]);
        } else {
            setFileList([]);
        }
    }, [dataViewDetail]);

    const uploadButton = (
        <div>
            <CloudUploadOutlined />
            <div style={{ marginTop: 8 }}>Upload</div>
        </div>
    );

    const getBase64 = (file: FileType): Promise<string> =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
        });

    const handlePreview = async (file: UploadFile) => {
        if (!file.url && !file.preview) {
            file.preview = await getBase64(file.originFileObj as FileType);
        }
        setPreviewImage(file.url || (file.preview as string));
        setPreviewOpen(true);
    };

    const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) =>
        setFileList(newFileList);

    return (
        <Drawer
            title="Chức năng xem chi tiết"
            width={"70vw"}
            onClose={() => {
                setOpenViewDetail(false);
                setDataViewDetail(null);
            }}
            open={openViewDetail}
        >
            <Descriptions title="Thông tin sách" bordered column={2}>
                <Descriptions.Item label="Id">{dataViewDetail?._id}</Descriptions.Item>
                <Descriptions.Item label="Tên sách">{dataViewDetail?.mainText}</Descriptions.Item>
                <Descriptions.Item label="Tác giả">{dataViewDetail?.author}</Descriptions.Item>
                <Descriptions.Item label="Giá tiền">
                    {new Intl.NumberFormat('vi-VN',
                        { style: 'currency', currency: 'VND' })
                        .format(Number(dataViewDetail?.price) || 0)}
                </Descriptions.Item>

                <Descriptions.Item label="Thể loại" span={2}>
                    <Badge status="processing" text={dataViewDetail?.category} />
                </Descriptions.Item>
                <Descriptions.Item label="Created At">
                    {dayjs(dataViewDetail?.createdAt).format(FORMATE_DATE_VN)}
                </Descriptions.Item>
                <Descriptions.Item label="Update At">
                    {dayjs(dataViewDetail?.updateAt).format(FORMATE_DATE_VN)}
                </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">Ảnh sách</Divider>
            <Upload
                action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
                listType="picture-card"
                fileList={fileList}
                onPreview={handlePreview}
                onChange={handleChange}
                showUploadList={{ showRemoveIcon: false }}
            >

            </Upload>

            {previewImage && (
                <Image
                    wrapperStyle={{ display: 'none' }}
                    preview={{
                        visible: previewOpen,
                        onVisibleChange: (visible) => setPreviewOpen(visible),
                        afterOpenChange: (visible) => !visible && setPreviewImage(''),
                    }}
                    src={previewImage}
                />
            )}
        </Drawer>
    );
};

export default DetailBook;
