import { FileSearchOutlined, FilePdfOutlined } from '@ant-design/icons';
import { Button, Card } from 'antd';

export default function StartPage(props: {
  onGoWizard: () => void;
  onGoResult: () => void;
}) {
  return (
    <div className="min-h-screen flex items-start sm:items-center justify-center bg-[#FFFFFF] px-4 py-6 sm:py-10">
      <div className="w-full max-w-[880px] mx-auto">
        <div className="mb-5">
          <div className="text-2xl sm:text-3xl font-extrabold text-[#00796A]">
            Xizmatlar
          </div>
          <div className="text-sm text-gray-500 mt-1">
            Sertifikatni tekshirish yoki natijani yuklab olish
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card
            bordered={false}
            style={{
              border: '1px solid #E1E1E1',
              borderRadius: 16,
              background: '#FFFFFF',
              boxShadow: '0 10px 24px rgba(0,0,0,0.05)',
            }}
            bodyStyle={{ padding: 18 }}
          >
            <div className="flex items-start gap-3">
              <div
                className="h-11 w-11 rounded-xl flex items-center justify-center"
                style={{ background: '#E1E1E1', color: '#00796A' }}
              >
                <FileSearchOutlined style={{ fontSize: 22 }} />
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-lg text-gray-900">
                  Sertifikatni tekshirish
                </div>
                <div className="text-sm text-gray-500 mt-1">
                  PINFL va pasport orqali shaxsni tasdiqlang va sertifikatni tanlang.
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <Button
                type="primary"
                onClick={props.onGoWizard}
                style={{
                  backgroundColor: '#00796A',
                  borderColor: '#00796A',
                  color: '#FFFFFF',
                  height: 44,
                  borderRadius: 12,
                  paddingInline: 18,
                  fontWeight: 800,
                }}
              >
                Boshlash
              </Button>
            </div>
          </Card>

          <Card
            bordered={false}
            style={{
              border: '1px solid #E1E1E1',
              borderRadius: 16,
              background: '#FFFFFF',
              boxShadow: '0 10px 24px rgba(0,0,0,0.05)',
            }}
            bodyStyle={{ padding: 18 }}
          >
            <div className="flex items-start gap-3">
              <div
                className="h-11 w-11 rounded-xl flex items-center justify-center"
                style={{ background: '#E1E1E1', color: '#00796A' }}
              >
                <FilePdfOutlined style={{ fontSize: 22 }} />
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-lg text-gray-900">
                  Natijani olish
                </div>
                <div className="text-sm text-gray-500 mt-1">
                  PINFL kiriting va natijani PDF shaklida ko‘ring yoki yuklab oling.
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <Button
                onClick={props.onGoResult}
                style={{
                  borderColor: '#00796A',
                  color: '#00796A',
                  height: 44,
                  borderRadius: 12,
                  paddingInline: 18,
                  fontWeight: 800,
                }}
              >
                Natija
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

