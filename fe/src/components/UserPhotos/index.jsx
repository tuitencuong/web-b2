import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Divider,
  List,
  ListItem,
  ListItemText,
  MobileStepper,
  Stack,
  Typography,
} from "@mui/material";

import "./styles.css";
import { Link, useNavigate, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { AppContext } from "../../context/AppContext";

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

/**
 * Define UserPhotos, a React component of Project 4.
 */
function UserPhotos () {
    const { advancedEnabled } = useContext(AppContext);
    const { userId, photoId } = useParams();
    const navigate = useNavigate();

    const [photos, setPhotos] = useState([]);
    const [errorText, setErrorText] = useState("");
  const [loading, setLoading] = useState(true);

    useEffect(() => {
      let ignore = false;
      if (!userId) return () => {};

      setLoading(true);

      fetchModel(`/photosOfUser/${userId}`)
        .then((data) => {
          if (ignore) return;
          setPhotos(Array.isArray(data) ? data : []);
          setErrorText("");
          setLoading(false);
        })
        .catch((err) => {
          if (ignore) return;
          setPhotos([]);
          setErrorText(err?.message || "Failed to load photos");
          setLoading(false);
        });

      return () => {
        ignore = true;
      };
    }, [userId]);

    const selectedPhotoIndex = useMemo(() => {
      if (!advancedEnabled) return -1;
      if (!photos.length) return -1;
      if (!photoId) return 0;
      const idx = photos.findIndex((p) => String(p._id) === String(photoId));
      return idx >= 0 ? idx : 0;
    }, [advancedEnabled, photos, photoId]);

    const selectedPhoto =
      selectedPhotoIndex >= 0 ? photos[selectedPhotoIndex] : null;

    useEffect(() => {
      if (!advancedEnabled) return;
      if (!userId) return;
      if (!photos.length) return;

      // Ensure the URL is bookmarkable to a specific photo.
      if (!photoId) {
        navigate(`/photos/${userId}/${photos[0]._id}`, { replace: true });
      }
    }, [advancedEnabled, userId, photos, photoId, navigate]);

    const renderComments = (photo) => {
      const comments = Array.isArray(photo.comments) ? photo.comments : [];
      if (!comments.length) {
        return (
          <Typography variant="body2" color="text.secondary">
            No comments yet.
          </Typography>
        );
      }

      return (
        <List dense>
          {comments.map((c) => (
            <ListItem key={c._id} alignItems="flex-start" disableGutters>
              <ListItemText
                primary={
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    <Typography
                      component={Link}
                      to={`/users/${c.user?._id}`}
                      sx={{ textDecoration: "none" }}
                    >
                      {c.user
                        ? `${c.user.first_name} ${c.user.last_name}`
                        : "Unknown user"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatDateTime(c.date_time)}
                    </Typography>
                  </Box>
                }
                secondary={c.comment}
              />
            </ListItem>
          ))}
        </List>
      );
    };

    const renderPhotoCard = (photo) => (
      <Card key={photo._id} variant="outlined" sx={{ mb: 2 }}>
        <CardMedia
          component="img"
          image={photoSrc(photo.file_name)}
          alt={photo.file_name}
          sx={{ maxHeight: 500, objectFit: "contain", bgcolor: "background.default" }}
        />
        <CardContent>
          <Stack spacing={1}>
            <Typography variant="subtitle2" color="text.secondary">
              {formatDateTime(photo.date_time)}
            </Typography>
            <Divider />
            <Typography variant="subtitle1">Comments</Typography>
            {renderComments(photo)}
          </Stack>
        </CardContent>
      </Card>
    );

    if (errorText) {
      return (
        <Typography variant="body2" color="error">
          {errorText}
        </Typography>
      );
    }

    if (loading) {
      return <Typography variant="body1">Loading photos...</Typography>;
    }

    if (!photos.length) {
      return <Typography variant="body1">No photos to display.</Typography>;
    }

    if (!advancedEnabled) {
      return <div>{photos.map(renderPhotoCard)}</div>;
    }

    if (!selectedPhoto) {
      return <Typography variant="body1">Loading photo...</Typography>;
    }

    const atStart = selectedPhotoIndex <= 0;
    const atEnd = selectedPhotoIndex >= photos.length - 1;

    return (
      <Box>
        {renderPhotoCard(selectedPhoto)}
        <MobileStepper
          variant="dots"
          steps={photos.length}
          position="static"
          activeStep={selectedPhotoIndex}
          nextButton={
            <Button
              size="small"
              onClick={() =>
                navigate(`/photos/${userId}/${photos[selectedPhotoIndex + 1]._id}`)
              }
              disabled={atEnd}
            >
              Next
            </Button>
          }
          backButton={
            <Button
              size="small"
              onClick={() =>
                navigate(`/photos/${userId}/${photos[selectedPhotoIndex - 1]._id}`)
              }
              disabled={atStart}
            >
              Back
            </Button>
          }
        />
      </Box>
    );
}

export default UserPhotos;
