import type { CSSProperties } from 'react';
import { Alert, Button, Card, Form, Input, Spin, Table } from 'antd';

type UserData = {
  fullName: string;
  birthDate: string;
  address: string;
};

export default function Step1_PersonalInfo(props: {
  readOnly: boolean;
  pinfl: string;
  passportNumber: string;
  userData: UserData | null;
  isLoading: boolean;
  error?: string;
  onVerify: (payload: { pinfl: string; passportNumber: string }) => Promise<void> | void;
  onContinue: () => void;
  continueDisabled: boolean;
}) {
  const [form] = Form.useForm();

  const greenBtnStyle: CSSProperties = {
    backgroundColor: '#00796A',
    borderColor: '#00796A',
    color: '#FFFFFF',
  };

  const passportValue = props.passportNumber?.toUpperCase?.() ?? props.passportNumber;

  return (
    <div>
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          pinfl: props.pinfl,
          passportNumber: passportValue,
        }}
        disabled={props.readOnly}
        onFinish={(values) =>
          props.onVerify({
            pinfl: values.pinfl,
            passportNumber: values.passportNumber,
          })
        }
      >
        <Form.Item
          label={<span className="font-semibold text-gray-700 text-[14px]">PINFL</span>}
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
            disabled={props.readOnly}
            size="large"
            style={{ fontSize: 16, height: 48 }}
          />
        </Form.Item>

        <Form.Item
          label={
            <span className="font-semibold text-gray-700 text-[14px]">
              Pasport raqami
            </span>
          }
          name="passportNumber"
          rules={[
            { required: true, message: 'Pasport raqami majburiy' },
            {
              pattern: /^[A-Z]{2}\d{7}$/,
              message: 'Format: AA1234567 (2 ta harf + 7 ta raqam)',
            },
          ]}
        >
          <Input
            placeholder="AA1234567"
            disabled={props.readOnly}
            maxLength={9}
            size="large"
            style={{ fontSize: 16, height: 48 }}
            onChange={(e) => {
              const next = e.target.value.toUpperCase();
              form.setFieldValue('passportNumber', next);
            }}
          />
        </Form.Item>

        {props.error && (
          <Alert
            type="error"
            showIcon
            message={props.error}
            style={{ marginBottom: 16 }}
          />
        )}

        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <Button
            type="primary"
            style={greenBtnStyle}
            htmlType="submit"
            loading={props.isLoading}
            disabled={props.readOnly}
          >
            Tasdiqlash
          </Button>

          {props.isLoading ? (
            <div className="flex items-center text-gray-600">
              <Spin size="small" style={{ marginRight: 8 }} /> Tekshirilmoqda...
            </div>
          ) : null}

          <Button
            type="primary"
            style={greenBtnStyle}
            onClick={props.onContinue}
          // disabled={props.continueDisabled}
          >
            Davom etish
          </Button>
        </div>
      </Form>

      {props.userData ? (
        <div className="mt-6">
          <Card
            bordered={false}
            style={{
              border: '1px solid #E1E1E1',
              borderRadius: 12,
              background: '#FFFFFF',
              boxShadow: '0 6px 18px rgba(0,0,0,0.04)',
            }}
            bodyStyle={{ padding: 16 }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: '#00796A' }}
              />
              <div className="font-bold text-[#00796A]">Tasdiqlangan ma'lumotlar</div>
            </div>

            <Table
              size="small"
              pagination={false}
              showHeader={false}
              bordered
              rowKey="key"
              columns={[
                {
                  title: 'Ko\'rsatkich',
                  dataIndex: 'label',
                  key: 'label',
                  width: '42%',
                  render: (text: string) => (
                    <span className="text-gray-600 font-semibold">{text}</span>
                  ),
                },
                {
                  title: 'Qiymat',
                  dataIndex: 'value',
                  key: 'value',
                  render: (text: string) => (
                    <span className="text-gray-900 font-medium">{text}</span>
                  ),
                },
              ]}
              dataSource={[
                { key: 'fio', label: 'FIO', value: props.userData.fullName },
                { key: 'birth', label: "Tug'ilgan sana", value: props.userData.birthDate },
                { key: 'address', label: 'Manzil', value: props.userData.address },
              ]}
            />
          </Card>
        </div>
      ) : null}
    </div>
  );
}

