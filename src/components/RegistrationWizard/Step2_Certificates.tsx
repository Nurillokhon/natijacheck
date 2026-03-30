import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Empty, Select, Spin, Table, Tag } from 'antd';
import type { Certificate } from '../../services/api';

export default function Step2_Certificates(props: {
  readOnly: boolean;
  certificates: Certificate[];
  selectedCertificate: Certificate | null;
  isLoading: boolean;
  error?: string;
  onLoad: () => Promise<void> | void;
  onSelect: (certificateId: string) => void;
  onContinue: () => void;
  continueDisabled: boolean;
}) {
  const tagColorMap = {
    success: '#00796A',
    warning: '#E1E1E1',
    error: '#00796A',
  } as const;

  const [hasRequestedLoad, setHasRequestedLoad] = useState(false);
  useEffect(() => {
    if (!hasRequestedLoad && !props.isLoading) {
      // Sertifikatlar ro'yxati step ochilganda yuklansin; agar bo'sh bo'lsa ham qayta chaqirmaymiz.
      if (props.certificates.length === 0 && !props.error) {
        setHasRequestedLoad(true);
        void props.onLoad();
      }
    }
  }, [hasRequestedLoad, props.certificates.length, props.error, props.isLoading, props.onLoad]);

  const infoRows = props.selectedCertificate
    ? [
        {
          key: 'name',
          label: 'Sertifikat nomi',
          value: props.selectedCertificate.name,
        },
        {
          key: 'id',
          label: 'ID',
          value: props.selectedCertificate.id,
        },
        {
          key: 'issued',
          label: 'Berilgan sana',
          value: props.selectedCertificate.issuedDate,
        },
        {
          key: 'expiry',
          label: 'Amal qilish muddati',
          value: props.selectedCertificate.expiryDate,
        },
        {
          key: 'status',
          label: 'Holat',
          value:
            props.selectedCertificate.status === 'success'
              ? 'Amalda'
              : props.selectedCertificate.status === 'warning'
                ? 'Muddati yaqin'
                : 'Muddati o\'tgan',
        },
      ]
    : [];

  const infoColumns = [
    {
      title: 'Ko\'rsatkich',
      dataIndex: 'label',
      key: 'label',
      width: '44%',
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
  ];

  const selectOptions = useMemo(() => {
    return props.certificates.map((cert) => {
      const statusText =
        cert.status === 'success'
          ? 'Amalda'
          : cert.status === 'warning'
            ? 'Muddati yaqin'
            : 'Muddati o\'tgan';

      return {
        value: cert.id,
        label: (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-semibold text-gray-800 truncate">
                {cert.name}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">
                {cert.issuedDate} - {cert.expiryDate}
              </div>
            </div>
            <Tag
              color={tagColorMap[cert.status]}
              style={{
                border: `1px solid #00796A`,
                color: cert.status === 'warning' ? '#00796A' : '#FFFFFF',
                borderRadius: 999,
                fontWeight: 800,
                whiteSpace: 'nowrap',
              }}
            >
              {statusText}
            </Tag>
          </div>
        ),
      };
    });
  }, [props.certificates]);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="text-gray-700 font-medium">
          Sertifikat(lar) ro\'yxati
        </div>
        {props.isLoading ? (
          <div className="flex items-center text-gray-600">
            <Spin size="small" style={{ marginRight: 8 }} />
            Yuklanmoqda...
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        {props.error ? (
          <Alert type="error" showIcon message={props.error} />
        ) : null}

        {!props.isLoading && props.certificates.length === 0 && !props.error ? (
          <Empty description="Ma\'lumot topilmadi" />
        ) : null}

        {props.certificates.length > 0 ? (
          <Select
            value={props.selectedCertificate?.id}
            options={selectOptions}
            placeholder="Sertifikatni tanlang"
            disabled={props.readOnly}
            loading={props.isLoading}
            onChange={(value) => props.onSelect(String(value))}
            className="w-full"
            size="large"
            style={{ width: '100%' }}
            showSearch
            optionFilterProp="value"
          />
        ) : null}
      </div>

      {props.selectedCertificate ? (
        <div className="mt-5">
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
                Tanlangan sertifikat ma'lumotlari
              </div>
              <Tag
                color={tagColorMap[props.selectedCertificate.status]}
                style={{
                  color:
                    props.selectedCertificate.status === 'warning'
                      ? '#00796A'
                      : '#FFFFFF',
                  borderRadius: 999,
                  border: `1px solid #00796A`,
                  fontWeight: 800,
                }}
              >
                {props.selectedCertificate.status === 'success'
                  ? 'Amalda'
                  : props.selectedCertificate.status === 'warning'
                    ? 'Muddati yaqin'
                    : 'Muddati o\'tgan'}
              </Tag>
            </div>
            <Table
              size="small"
              pagination={false}
              showHeader={false}
              bordered
              rowKey="key"
              columns={infoColumns}
              dataSource={infoRows}
            />
          </Card>
        </div>
      ) : null}

      <div className="mt-5 flex justify-end">
        <Button
          type="primary"
          style={{
            backgroundColor: '#00796A',
            borderColor: '#00796A',
            color: '#FFFFFF',
          }}
          onClick={props.onContinue}
          disabled={props.continueDisabled}
        >
          Davom etish
        </Button>
      </div>

    </div>
  );
}

