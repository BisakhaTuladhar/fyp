import Badge from '../ui/Badge';

export default function BookingStatus({ status }) {
  const statusConfig = {
    pending: { variant: 'warning', label: 'Pending Approval' },
    confirmed: { variant: 'success', label: 'Confirmed' },
    in_progress: { variant: 'info', label: 'In Progress' },
    completed: { variant: 'primary', label: 'Completed' },
    cancelled: { variant: 'danger', label: 'Cancelled' },
    disputed: { variant: 'danger', label: 'Disputed' },
  };

  const config = statusConfig[status] || { variant: 'default', label: status };

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
