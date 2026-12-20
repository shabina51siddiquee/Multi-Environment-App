import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Tickets.css";

// Requests go to the same origin that served the page (the frontend Nginx on :3000),
// which reverse-proxies /api/dev/* to dev-backend and /api/prod/* to prod-backend.
// The REACT_APP_* build-time variables allow overriding this when running outside Docker.
const API_ENDPOINTS = {
  dev: process.env.REACT_APP_DEV_API_URL || "/api/dev/tickets",
  prod: process.env.REACT_APP_PROD_API_URL || "/api/prod/tickets",
};

const Tickets = ({ env }) => {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState(null);
  const apiUrl = API_ENDPOINTS[env];
  useEffect(() => {
    setError(null);
    axios
      .get(apiUrl)
      .then((response) => setTasks(response.data.tasks || []))
      .catch((error) => {
        console.error("Error fetching data:", error);
        setError(`Could not load ${env} tickets from ${apiUrl}`);
      });
  }, [apiUrl, env]);

  return (
    <div className="tickets-container">
      <h1>{env.toUpperCase()} Tickets</h1>
      {error && <p className="error-message">{error}</p>}
      <div className="task-container">
        <div className="column completed">
          <h2>Completed Tickets</h2>
          <ul>
            {tasks.filter(task => task.completed).map((task, index) => (
              <li key={index} className="task-item">
                {task.title} ({task.description})
                <br />
                <span className="created-at">Created At: {task.created_at}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="column pending">
          <h2>Pending Tickets</h2>
          <ul>
            {tasks.filter(task => !task.completed).map((task, index) => (
              <li key={index} className="task-item">
                {task.title} ({task.description})
                <br />
                <span className="created-at">Created At: {task.created_at}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Tickets;
