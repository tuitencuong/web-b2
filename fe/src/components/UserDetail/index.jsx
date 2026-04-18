import React, { useEffect, useState } from "react";
import { Button, Divider, Stack, Typography } from "@mui/material";

import "./styles.css";
import { Link, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

/**
 * Define UserDetail, a React component of Project 4.
 */
function UserDetail() {
    const { userId } = useParams();
    const [user, setUser] = useState(null);
    const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(true);

    useEffect(() => {
      let ignore = false;
      if (!userId) return () => {};

      setLoading(true);

      fetchModel(`/user/${userId}`)
        .then((data) => {
          if (ignore) return;
          setUser(data);
          setErrorText("");
          setLoading(false);
        })
        .catch((err) => {
          if (ignore) return;
          setUser(null);
          setErrorText(err?.message || "Failed to load user");
          setLoading(false);
        });

      return () => {
        ignore = true;
      };
    }, [userId]);

    return (
      <div>
        {errorText ? (
          <Typography variant="body2" color="error" sx={{ mb: 1 }}>
            {errorText}
          </Typography>
        ) : null}

        {loading ? (
          <Typography variant="body1">Loading user...</Typography>
        ) : null}

        {(!loading && user) ? (
          <Stack spacing={1.5}>
            <Typography variant="h5">
              {user.first_name} {user.last_name}
            </Typography>

            <Divider />

            <Typography variant="body1">
              <strong>Location:</strong> {user.location}
            </Typography>
            <Typography variant="body1">
              <strong>Occupation:</strong> {user.occupation}
            </Typography>
            <Typography variant="body1">
              <strong>Description:</strong> {user.description}
            </Typography>

            <div>
              <Button
                component={Link}
                to={`/photos/${user._id}`}
                variant="contained"
              >
                View Photos
              </Button>
            </div>
          </Stack>
        ) : null}

        {!loading && !user && !errorText ? (
          <Typography variant="body1">User not found.</Typography>
        ) : null}
      </div>
    );
}

export default UserDetail;
