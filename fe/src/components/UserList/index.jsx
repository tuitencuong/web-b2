import React, { useEffect, useState } from "react";
import {
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

/**
 * Define UserList, a React component of Project 4.
 */
function UserList () {
    const [users, setUsers] = useState([]);
    const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(true);

    useEffect(() => {
      let ignore = false;
      fetchModel("/user/list")
        .then((data) => {
          if (ignore) return;
          setUsers(Array.isArray(data) ? data : []);
          setErrorText("");
          setLoading(false);
        })
        .catch((err) => {
          if (ignore) return;
          setUsers([]);
          setErrorText(err?.message || "Failed to load users");
          setLoading(false);
        });

      return () => {
        ignore = true;
      };
    }, []);

    return (
      <div>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Users
        </Typography>
        {loading ? (
          <Typography variant="body2" sx={{ mb: 1 }}>
            Loading...
          </Typography>
        ) : null}
        {errorText ? (
          <Typography variant="body2" color="error" sx={{ mb: 1 }}>
            {errorText}
          </Typography>
        ) : null}
        <List component="nav">
          {users.map((item) => (
            <React.Fragment key={item._id}>
              <ListItem disablePadding>
                <ListItemButton component={Link} to={`/users/${item._id}`}>
                  <ListItemText primary={`${item.first_name} ${item.last_name}`} />
                </ListItemButton>
              </ListItem>
              <Divider />
            </React.Fragment>
          ))}
        </List>
      </div>
    );
}

export default UserList;
