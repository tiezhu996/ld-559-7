import { Card, Col, Row, Space, Statistic, Typography, List, Tag } from 'antd';
import {
  DashboardOutlined,
  ExclamationCircleOutlined,
  WarningOutlined,
  ClockCircleOutlined,
  MedicineBoxOutlined,
  CalendarOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { dashboardApi, DashboardItem } from '../api/dashboardApi';
import { PetAvatar } from '../components/common/PetAvatar';
import { formatDate } from '../utils/format';

const urgencyConfig: Record<string, { color: string; label: string; icon: React.ReactNode }> = {
  overdue: { color: 'red', label: '已过期', icon: <ExclamationCircleOutlined /> },
  urgent: { color: 'orange', label: '紧急', icon: <WarningOutlined /> },
  upcoming: { color: 'gold', label: '即将到期', icon: <ClockCircleOutlined /> },
  normal: { color: 'green', label: '正常', icon: <DashboardOutlined /> },
};

const categoryConfig: Record<string, { route: string; icon: React.ReactNode; label: string }> = {
  VACCINE: { route: '/vaccines', icon: <CalendarOutlined />, label: '疫苗' },
  MEDICAL: { route: '/medical', icon: <MedicineBoxOutlined />, label: '就诊' },
  INSURANCE: { route: '/insurance', icon: <SafetyCertificateOutlined />, label: '保险' },
};

function UrgencyTag({ urgency }: { urgency: string }) {
  const cfg = urgencyConfig[urgency] || urgencyConfig.normal;
  return (
    <Tag color={cfg.color} icon={cfg.icon}>
      {cfg.label}
    </Tag>
  );
}

function CategoryLink({ category, petId }: { category: string; petId: string }) {
  const cfg = categoryConfig[category] || categoryConfig.MEDICAL;
  return (
    <Link to={`${cfg.route}?petId=${petId}`} className="dash-category-link">
      <Tag icon={cfg.icon}>{cfg.label}</Tag>
      前往处理
    </Link>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.summary(),
  });

  const items = data?.items || [];
  const overdue = items.filter((i) => i.urgency === 'overdue');
  const urgent = items.filter((i) => i.urgency === 'urgent');
  const upcoming = items.filter((i) => i.urgency === 'upcoming');

  return (
    <Space direction="vertical" size={20} className="page-block">
      <div className="page-heading">
        <div>
          <Typography.Title level={2}>首页看板</Typography.Title>
          <Typography.Text type="secondary">汇总所有宠物待办与动态，按紧急程度排序。</Typography.Text>
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card loading={isLoading} className="dash-stat-card dash-stat--pets">
            <Statistic title="宠物总数" value={data?.totalPets ?? 0} prefix={<DashboardOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card loading={isLoading} className="dash-stat-card dash-stat--overdue">
            <Statistic title="已过期" value={data?.overdueCount ?? 0} prefix={<ExclamationCircleOutlined />} valueStyle={{ color: '#cf1322' }} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card loading={isLoading} className="dash-stat-card dash-stat--urgent">
            <Statistic title="紧急待办" value={data?.urgentCount ?? 0} prefix={<WarningOutlined />} valueStyle={{ color: '#fa8c16' }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card title={<span><ExclamationCircleOutlined style={{ color: '#cf1322', marginRight: 8 }} />已过期</span>} className="dash-section dash-section--overdue">
            <TodoList items={overdue} empty="暂无过期项" />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title={<span><WarningOutlined style={{ color: '#fa8c16', marginRight: 8 }} />紧急待办</span>} className="dash-section dash-section--urgent">
            <TodoList items={urgent} empty="暂无紧急项" />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title={<span><ClockCircleOutlined style={{ color: '#d48806', marginRight: 8 }} />即将到期</span>} className="dash-section dash-section--upcoming">
            <TodoList items={upcoming} empty="暂无即将到期项" />
          </Card>
        </Col>
      </Row>

      <Card title="全部待办（按紧急程度排序）" className="dash-section">
        <List
          loading={isLoading}
          dataSource={items}
          renderItem={(item) => <TodoListItem item={item} />}
          locale={{ emptyText: '所有待办均已完成，太棒了！' }}
        />
      </Card>
    </Space>
  );
}

function TodoList({ items, empty }: { items: DashboardItem[]; empty: string }) {
  if (!items.length) {
    return <Typography.Text type="secondary">{empty}</Typography.Text>;
  }
  return (
    <List
      dataSource={items}
      renderItem={(item) => <TodoListItem item={item} />}
    />
  );
}

function TodoListItem({ item }: { item: DashboardItem }) {
  return (
    <List.Item className="dash-todo-item" extra={<CategoryLink category={item.category} petId={item.petId} />}>
      <List.Item.Meta
        avatar={<PetAvatar name={item.petName} species={'DOG' as any} size={40} />}
        title={
          <Space>
            {item.title}
            <UrgencyTag urgency={item.urgency} />
          </Space>
        }
        description={`${item.description} · ${formatDate(item.dueDate)}`}
      />
    </List.Item>
  );
}
