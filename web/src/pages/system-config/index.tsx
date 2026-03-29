import { useEffect, useState } from 'react';
import { Button, Card, Form, Input, Select, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';

import { listSystemConfigs, updateSystemConfigs, type SystemConfigItem } from '../../services/api';

export default function SystemConfigPage() {
  const [data, setData] = useState<SystemConfigItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const resp = await listSystemConfigs();
      setData(resp);
      form.setFieldsValue({
        items: resp.map((item) => ({
          config_key: item.config_key,
          config_value: item.config_value,
          value_type: item.value_type,
          description: item.description,
        })),
      });
    } catch (error) {
      message.error(error instanceof Error ? error.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const columns: ColumnsType<SystemConfigItem> = [
    { title: '配置键', dataIndex: 'config_key', width: 280 },
    { title: '当前值', dataIndex: 'config_value', width: 180 },
    { title: '类型', dataIndex: 'value_type', width: 100, render: (value) => <Tag>{value}</Tag> },
    { title: '说明', dataIndex: 'description', render: (value) => value || '-' },
  ];

  return (
    <div className="responsive-grid page-section">
      <Card className="page-card span-6" bordered={false}>
        <Typography.Title level={4}>当前配置总览</Typography.Title>
        <Table rowKey="id" columns={columns} dataSource={data} loading={loading} pagination={false} scroll={{ x: 760 }} />
      </Card>
      <Card className="page-card span-6" bordered={false}>
        <div className="table-toolbar">
          <Typography.Title level={4} style={{ margin: 0 }}>
            配置编辑
          </Typography.Title>
          <div className="actions">
            <Button
              type="primary"
              onClick={async () => {
                const values = await form.validateFields();
                try {
                  await updateSystemConfigs(values.items);
                  message.success('配置已更新');
                  void load();
                } catch (error) {
                  message.error(error instanceof Error ? error.message : '更新失败');
                }
              }}
            >
              保存配置
            </Button>
          </div>
        </div>
        <Form form={form} layout="vertical">
          <Form.List name="items">
            {(fields) => (
              <Space direction="vertical" style={{ width: '100%' }} size={14}>
                {fields.map((field) => (
                  <Card key={field.key} size="small">
                    <Form.Item name={[field.name, 'config_key']} label="配置键">
                      <Input disabled />
                    </Form.Item>
                    <Form.Item name={[field.name, 'config_value']} label="配置值" rules={[{ required: true }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name={[field.name, 'value_type']} label="值类型" rules={[{ required: true }]}>
                      <Select
                        options={[
                          { label: 'bool', value: 'bool' },
                          { label: 'decimal', value: 'decimal' },
                          { label: 'string', value: 'string' },
                        ]}
                      />
                    </Form.Item>
                    <Form.Item name={[field.name, 'description']} label="说明">
                      <Input.TextArea rows={2} />
                    </Form.Item>
                  </Card>
                ))}
              </Space>
            )}
          </Form.List>
        </Form>
      </Card>
    </div>
  );
}
