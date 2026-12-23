import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/store/slices/notificationsSlice';
import { useOutsideClick } from '@/hooks/useOutsideClick';

export function NotificationMenu() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, error } = useSelector((state) => state.notifications);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useOutsideClick(menuRef, () => setOpen(false), open);

  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) dispatch(fetchNotifications());
    };
    const intervalId = window.setInterval(refresh, 10000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
    };
  }, [dispatch]);

  const unreadCount = items.filter((n) => n.unread).length;

  return (
    <div className={`notification-menu${open ? ' is-open' : ''}`} ref={menuRef}>
      <button
        type="button"
        className="notification-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Notifications"
        title="Notifications"
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);
          if (nextOpen) dispatch(fetchNotifications());
        }}
      >
        <Bell size={19} />
        {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
      </button>

      {open && (
        <div className="notification-popover" role="menu">
          <div className="notification-header">
            <strong>Notifications</strong>
            <button
              type="button"
              className="mark-read-btn"
              disabled={unreadCount === 0}
              onClick={() => dispatch(markAllNotificationsRead())}
            >
              Mark all read
            </button>
          </div>
          <div className="notification-list">
            {error && <p className="notification-empty" role="alert">{error}</p>}
            {items.length === 0 && !error ? (
              <p className="notification-empty">You are all caught up.</p>
            ) : (
              items.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  role="menuitem"
                  className={`notification-item${note.unread ? ' is-unread' : ''}`}
                  onClick={() => {
                    if (note.unread) dispatch(markNotificationRead(note.id));
                    if (note.projectRequestId) {
                      navigate(`/projects?requestId=${encodeURIComponent(note.projectRequestId)}`);
                      setOpen(false);
                    } else if (note.clientId) {
                      navigate(`/clients?clientId=${encodeURIComponent(note.clientId)}`);
                      setOpen(false);
                    }
                  }}
                >
                  <span className="notification-dot" />
                  <span className="notification-item-body">
                    <strong>{note.title}</strong>
                    <span>{note.detail}</span>
                    <small>{note.time}</small>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
