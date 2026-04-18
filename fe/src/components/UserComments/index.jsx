import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardMedia,
  Stack,
  Typography,
} from "@mui/material";
import { Link, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function photoSrc(fileName) {
  try {
    // CRA/Webpack: include images via a context require.
    // eslint-disable-next-line global-require, import/no-dynamic-require
    return require(`../../images/${fileName}`);
  } catch {
    return "";
  }
}

function UserComments() {
  const { userId } = useParams();
  const [comments, setComments] = useState([]);
  const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    if (!userId) return () => {};

    setLoading(true);

    fetchModel(`/user/${userId}/comments`)
      .then((data) => {
        if (ignore) return;
        setComments(Array.isArray(data) ? data : []);
        setErrorText("");
        setLoading(false);
      })
      .catch((error) => {
        if (ignore) return;
        setComments([]);
        setErrorText(error?.message || "Failed to load user comments");
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [userId]);

  if (loading) {
    return <Typography variant="body1">Loading comments...</Typography>;
  }

  if (errorText) {
    return (
      <Typography variant="body2" color="error">
        {errorText}
      </Typography>
    );
  }

  if (!comments.length) {
    return <Typography variant="body1">This user has not authored any comment yet.</Typography>;
  }

  return (
    <Stack spacing={2}>
      {comments.map((item) => {
        const detailPath = `/photos/${item.photo.user_id}/${item.photo._id}`;

        return (
          <Card key={item._id} variant="outlined" sx={{ overflow: "hidden" }}>
            <Stack direction={{ xs: "column", sm: "row" }}>
              <Link to={detailPath} style={{ textDecoration: "none" }}>
                <CardMedia
                  component="img"
                  image={photoSrc(item.photo.file_name)}
                  alt={item.photo.file_name}
                  sx={{
                    width: { sm: 180 },
                    height: 130,
                    objectFit: "cover",
                    bgcolor: "background.default",
                  }}
                />
              </Link>

              <CardContent sx={{ flex: 1 }}>
                <Typography
                  component={Link}
                  to={detailPath}
                  variant="body1"
                  sx={{ textDecoration: "none", color: "inherit", fontWeight: 500 }}
                >
                  {item.comment}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {formatDateTime(item.date_time)}
                </Typography>
              </CardContent>
            </Stack>
          </Card>
        );
      })}
    </Stack>
  );
}

export default UserComments;
