import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useIsAdmin } from '../../hooks/useRole';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { createGlobalNotification } from '../../firebase/notifications';
import { UserData } from '../../firebase/auth';
import './Admin.css';

const AdminNotifications = () => {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = useIsAdmin();
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [targetType, setTargetType] = useState<'all' | 'users' | 'enterprises'>('all');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user || !isAdmin) {
        navigate('/hotels');
      } else {
        loadUsers();
      }
    }
  }, [user, isAdmin, authLoading, navigate]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const usersList: UserData[] = [];
      usersSnapshot.forEach((doc) => {
        usersList.push({ uid: doc.id, ...doc.data() } as UserData);
      });
      setUsers(usersList);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      alert('Please enter a message.');
      return;
    }

    setSending(true);
    try {
      let userIds: string[] = [];

      if (targetType === 'all') {
        userIds = users.map((u) => u.uid);
      } else if (targetType === 'users') {
        userIds = users.filter((u) => u.role === 'user').map((u) => u.uid);
      } else if (targetType === 'enterprises') {
        userIds = users.filter((u) => u.role === 'enterprise').map((u) => u.uid);
      } else if (selectedUsers.length > 0) {
        userIds = selectedUsers;
      }

      if (userIds.length === 0) {
        alert('No users selected.');
        setSending(false);
        return;
      }

      await createGlobalNotification(userIds, message);
      alert('Notification sent successfully!');
      setMessage('');
      setSelectedUsers([]);
      setTargetType('all');
    } catch (error) {
      console.error('Error sending notification:', error);
      alert('Failed to send notification. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleUserToggle = (uid: string) => {
    setSelectedUsers((prev) =>
      prev.includes(uid)
        ? prev.filter((id) => id !== uid)
        : [...prev, uid]
    );
  };

  if (authLoading || loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="admin-page">
        <h1 className="page-title">Send Notifications</h1>

        <div className="admin-notification-form">
          <form onSubmit={handleSendNotification}>
            <div className="form-group">
              <label htmlFor="targetType" className="form-label">
                Target Audience
              </label>
              <select
                id="targetType"
                className="form-select"
                value={targetType}
                onChange={(e) => {
                  setTargetType(e.target.value as 'all' | 'users' | 'enterprises');
                  setSelectedUsers([]);
                }}
              >
                <option value="all">All Users</option>
                <option value="users">All Regular Users</option>
                <option value="enterprises">All Enterprises</option>
                <option value="selected">Selected Users</option>
              </select>
            </div>

            {targetType === 'selected' && (
              <div className="form-group">
                <label className="form-label">Select Users</label>
                <div className="admin-user-select">
                  {users.map((userData) => (
                    <label key={userData.uid} className="admin-user-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(userData.uid)}
                        onChange={() => handleUserToggle(userData.uid)}
                      />
                      <span>
                        {userData.name} ({userData.email}) - {userData.role}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="message" className="form-label">
                Message
              </label>
              <textarea
                id="message"
                className="form-textarea"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter notification message..."
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={sending}
            >
              {sending ? 'Sending...' : 'Send Notification'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminNotifications;

