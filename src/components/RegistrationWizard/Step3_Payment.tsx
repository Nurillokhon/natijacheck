import type { CSSProperties, ReactNode } from 'react';
import { Alert, Button, Card, Table, Tag } from 'antd';
import type { Certificate, UserData } from '../../services/api';

export default function Step3_Payment(props: {
  readOnly: boolean;
  pinfl: string;
  passportNumber: string;
  userData: UserData | null;
  selectedCertificate: Certificate | null;
  isLoading: boolean;
  error?: string;
  onPay: () => Promise<void> | void;
  payDisabled: boolean;
}) {
  const primaryBtnStyle: CSSProperties = {
    backgroundColor: '#00796A',
    borderColor: '#00796A',
    color: '#FFFFFF',
  };

  const isPaymentEnabled = !!props.userData && !!props.selectedCertificate;

  const statusTag = (() => {
    const status = props.selectedCertificate?.status;
    if (!status) return null;

    const isWarning = status === 'warning';

    const style = {
      background: isWarning ? '#E1E1E1' : '#00796A',
      border: `1px solid #00796A`,
      color: isWarning ? '#00796A' : '#FFFFFF',
      borderRadius: 999,
      fontWeight: 700,
      paddingInline: 12,
      paddingBlock: 6,
    } as const;

    return (
      <Tag style={style} color={undefined}>
        {status === 'success'
          ? 'Amalda'
          : status === 'warning'
            ? 'Muddati yaqin'
            : 'Muddati o\'tgan'}
      </Tag>
    );
  })();

  type Row = { key: string; label: string; value: ReactNode };

  const userRows: Row[] = [
    { key: 'fio', label: 'FIO', value: props.userData?.fullName ?? '-' },
    { key: 'pinfl', label: 'PINFL', value: props.userData ? props.pinfl : '-' },
    {
      key: 'passport',
      label: 'Pasport raqami',
      value: props.userData ? props.passportNumber : '-',
    },
    {
      key: 'birth',
      label: 'Tug\'ilgan sana',
      value: props.userData?.birthDate ?? '-',
    },
    {
      key: 'address',
      label: 'Manzil',
      value: props.userData?.address ?? '-',
    },
  ];

  const certRows: Row[] = [
    {
      key: 'certName',
      label: 'Sertifikat nomi',
      value: props.selectedCertificate?.name ?? '-',
    },
    { key: 'certId', label: 'ID', value: props.selectedCertificate?.id ?? '-' },
    {
      key: 'issued',
      label: 'Berilgan sana',
      value: props.selectedCertificate?.issuedDate ?? '-',
    },
    {
      key: 'expiry',
      label: 'Amal qilish muddati',
      value: props.selectedCertificate?.expiryDate ?? '-',
    },
    {
      key: 'amount',
      label: 'To\'lov summasi',
      value: props.selectedCertificate ? "1 200 000 so'm (Demo)" : '-',
    },
  ];

  const tableColumns = [
    {
      title: 'Ko\'rsatkich',
      dataIndex: 'label',
      key: 'label',
      width: '44%',
      render: (text: ReactNode) => (
        <span className="text-gray-600 font-semibold">{text}</span>
      ),
    },
    {
      title: 'Qiymat',
      dataIndex: 'value',
      key: 'value',
      render: (text: ReactNode) => (
        <span className="text-gray-900 font-medium">{text}</span>
      ),
    },
  ];

  return (
    <div>
      {!isPaymentEnabled ? (
        <Alert
          type="warning"
          showIcon
          message="To'lovni amalga oshirish uchun shaxsiy ma'lumotlar va sertifikat talab qilinadi"
          style={{ marginBottom: 16 }}
        />
      ) : null}

      {props.error ? (
        <Alert
          type="error"
          showIcon
          message={props.error}
          style={{ marginBottom: 16 }}
        />
      ) : null}

      <div className="mb-5">
        <div className="flex items-center gap-3">
          <div
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: '#00796A' }}
          />
          <div className="font-bold text-[#00796A]">To'lovni tasdiqlash</div>
          <div className="text-xs text-gray-500">
            Ma'lumotlaringizni ko'rib chiqing
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
          <div className="text-sm font-bold text-[#00796A] mb-3">
            Foydalanuvchi ma'lumotlari
          </div>
          <Table
            size="small"
            pagination={false}
            showHeader={false}
            bordered
            rowKey="key"
            columns={tableColumns}
            dataSource={userRows}
          />
        </Card>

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
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="text-sm font-bold text-[#00796A]">
              Tanlangan sertifikat
            </div>
            {statusTag}
          </div>
          <Table
            size="small"
            pagination={false}
            showHeader={false}
            bordered
            rowKey="key"
            columns={tableColumns}
            dataSource={certRows}
          />
        </Card>
      </div>

      <div className="mt-5 flex justify-end">
        <Button
          type="primary"
          style={primaryBtnStyle}
          onClick={() => props.onPay()}
          loading={props.isLoading}
          disabled={props.payDisabled}
        >
          To'lovni amalga oshirish
        </Button>
      </div>
    </div>
  );
}

