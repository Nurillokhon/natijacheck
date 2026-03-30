import { Button, Result } from 'antd';
import type { CSSProperties } from 'react';

export default function Step4_Success(props: { onReset: () => void }) {
  const greenBtnStyle: CSSProperties = {
    backgroundColor: '#00796A',
    borderColor: '#00796A',
    color: '#FFFFFF',
  };

  return (
    <Result
      status="success"
      title="Ma'lumotlaringiz yuborildi"
      subTitle="uzbmb.uz saytidan natijalarni ko'rishingiz mumkin"
      extra={[
        <Button
          key="show"
          type="primary"
          style={greenBtnStyle}
          href="https://uzbmb.uz"
          target="_blank"
          rel="noopener noreferrer"
        >
          Natijani ko'rish
        </Button>,
        <Button key="reset" onClick={props.onReset}>
          Boshidan boshlash
        </Button>,
      ]}
    />
  );
}

