const NOTICE_ICONS = {
  error: "3",
  warning: "2",
  info: "1",
};

export default function NoticeBanner({ notice, onClose }) {
  if (!notice) {
    return null;
  }

  return (
    <div className={`notice notice-${notice.type}`}>
      <span className="notice-icon">{NOTICE_ICONS[notice.type]}</span>
      <div className="notice-body">
        <strong>{notice.title}: </strong>
        <span>{notice.message}</span>
      </div>
      <button type="button" className="btn" onClick={onClose}>
        Закрыть
      </button>
    </div>
  );
}