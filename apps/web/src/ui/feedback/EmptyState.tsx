import {
  containerClass,
  titleClass,
  descriptionClass,
  actionClass,
} from '../../styles/ui/feedback/EmptyState';

type Props = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className={containerClass}>
      <h2 className={titleClass}>{title}</h2>

      {description && <p className={descriptionClass}>{description}</p>}

      {action && <div className={actionClass}>{action}</div>}
    </div>
  );
}
