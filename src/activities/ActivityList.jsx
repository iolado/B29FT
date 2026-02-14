import { useState } from "react";


export default function ActivityList({ activities, setActivities, token }) {

  const [errorById, setErrorById] = useState({});
  const [deletingIds, setDeletingIds] = useState(new Set());

  async function handleDelete(activityId) {
    
    setErrorById((prev) => {
      const next = { ...prev };
      delete next[activityId];
      return next;
    });
    
    setDeletingIds((prev) => new Set(prev).add(activityId));

    try {
      const res = await fetch(
        `https://your-api-url.com/api/activities/${activityId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        }
      );

      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        setErrorById((prev) => ({
          ...prev,
          [activityId]: "You must be logged in to delete this activity.",
        }));
        return;
      }

      if (res.status === 403) {
        setErrorById((prev) => ({
          ...prev,
          [activityId]: "You are not authorized to delete this activity.",
        }));
        return;
      }

      if (!res.ok) {
        setErrorById((prev) => ({
          ...prev,
          [activityId]: data?.message || "Failed to delete activity.",
        }));
        return;
      }

      setActivities((prev) =>
        prev.filter((activity) => activity.id !== activityId)
      );
    } catch (err) {
      setErrorById((prev) => ({
        ...prev,
        [activityId]: "Network error while deleting.",
      }));
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(activityId);
        return next;
      });
    }
  }

  return (
    <ul>
      {activities.map((activity) => {
        const isDeleting = deletingIds.has(activity.id);
        const error = errorById[activity.id];

        return (
          <li key={activity.id} style={{ marginBottom: "8px" }}>
            <span>{activity.name}</span>

            {/* Show delete only if logged in */}
            {token && (
              <button
                onClick={() => handleDelete(activity.id)}
                disabled={isDeleting}
                style={{ marginLeft: "10px" }}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            )}

            {/* Error message */}
            {error && (
              <div style={{ color: "red", fontSize: "0.9em" }}>
                {error}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
