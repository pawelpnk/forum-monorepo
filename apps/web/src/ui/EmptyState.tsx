type Props = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function EmptyState({ title, description, action }: Props) {
  return (
    <div style={{ padding: 16 }}>
      <h2>{title}</h2>

      {description && (
        <div style={{ marginTop: 4, opacity: 0.8 }}>{description}</div>
      )}

      {action && <div style={{ marginTop: 12 }}>{action}</div>}
    </div>
  );
}
