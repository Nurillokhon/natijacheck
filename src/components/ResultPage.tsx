import { ArrowLeftOutlined, EyeOutlined, DownloadOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Modal, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { fetchResultPdf } from '../services/api';

export default function ResultPage(props: { onBack: () => void }) {
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(values: { pinfl: string }) {
    setError(null);
    setSuccess(null);
    setIsLoading(true);
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    setPdfUrl(null);

    try {
      const blob = await fetchResultPdf(values.pinfl);
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
      setSuccess('Natija topildi. PDF ni ko‘rishingiz yoki yuklab olishingiz mumkin.');
    } catch (e) {
      setError(e instanceof Error ? e.message : "Natija topilmadi");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  function onPreview() {
    if (!pdfUrl) return;
    setIsPreviewOpen(true);
  }

  function onDownload() {
    if (!pdfUrl) return;
    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = 'natija.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div className="min-h-screen flex items-start sm:items-center justify-center bg-[#FFFFFF] px-4 py-6 sm:py-10">
      <div className="w-full max-w-[720px] mx-auto">
        <div className="mb-3">
          <Button icon={<ArrowLeftOutlined />} onClick={props.onBack}>
            Orqaga
          </Button>
        </div>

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
          <div className="text-xl font-extrabold text-[#00796A]">Natijani olish</div>
          <div className="text-sm text-gray-500 mt-1">
            PINFL kiriting va natijani PDF shaklida oling.
          </div>

          <div className="mt-5">
            <Form form={form} layout="vertical" onFinish={onSubmit}>
              <Form.Item
                label={<span className="font-semibold text-gray-700">PINFL</span>}
                name="pinfl"
                rules={[
                  { required: true, message: 'PINFL majburiy' },
                  { pattern: /^\d{14}$/, message: 'PINFL faqat 14 ta raqam bo\'lishi kerak' },
                ]}
              >
                <Input
                  inputMode="numeric"
                  placeholder="Masalan: 12345678901234"
                  maxLength={14}
                  size="large"
                  style={{ fontSize: 16, height: 48 }}
                />
              </Form.Item>

              {error ? (
                <Alert type="error" showIcon message={error} style={{ marginBottom: 12 }} />
              ) : null}
              {success ? (
                <Alert type="success" showIcon message={success} style={{ marginBottom: 12 }} />
              ) : null}

              <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={isLoading}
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
                  Natijani topish
                </Button>

                {pdfUrl ? (
                  <div className="flex gap-2">
                    <Button icon={<EyeOutlined />} onClick={onPreview}>
                      Ko‘rish
                    </Button>
                    <Button icon={<DownloadOutlined />} onClick={onDownload}>
                      Yuklab olish
                    </Button>
                  </div>
                ) : null}
              </div>

              {isLoading ? (
                <div className="mt-3 text-gray-600 flex items-center gap-2">
                  <Spin size="small" /> PDF tayyorlanmoqda...
                </div>
              ) : null}
            </Form>
          </div>
        </Card>
      </div>

      <Modal
        title="Natija (PDF)"
        open={isPreviewOpen}
        onCancel={() => setIsPreviewOpen(false)}
        footer={null}
        width={900}
        styles={{ body: { padding: 0 } }}
      >
        {pdfUrl ? (
          <iframe
            src={pdfUrl}
            title="Natija PDF"
            style={{ width: '100%', height: '75vh', border: 'none' }}
          />
        ) : null}
      </Modal>
    </div>
  );
}

