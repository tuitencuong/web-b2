import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  AppBar,
  Box,
  Checkbox,
  FormControlLabel,
  Toolbar,
  Typography,
} from "@mui/material";
import { matchPath, useLocation } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";
import { AppContext } from "../../context/AppContext";

/**
 * Define TopBar, a React component of Project 4.
 */
function TopBar () {
    const { advancedEnabled, setAdvancedEnabled } = useContext(AppContext);
    const location = useLocation();
    const [userName, setUserName] = useState("");

    const routeInfo = useMemo(() => {
      const usersMatch = matchPath({ path: "/users/:userId" }, location.pathname);
      if (usersMatch?.params?.userId) {
        return { view: "user", userId: usersMatch.params.userId };
      }

      const commentsMatch = matchPath(
        { path: "/comments/:userId" },
        location.pathname
      );
      if (commentsMatch?.params?.userId) {
        return { view: "comments", userId: commentsMatch.params.userId };
      }

      const photosMatch = matchPath(
        { path: "/photos/:userId/:photoId?" },
        location.pathname
      );
      if (photosMatch?.params?.userId) {
        return { view: "photos", userId: photosMatch.params.userId };
      }

      if (matchPath({ path: "/users" }, location.pathname)) {
        return { view: "users" };
      }

      return { view: "other" };
    }, [location.pathname]);

    useEffect(() => {
      let ignore = false;
      if (!routeInfo.userId) {
        setUserName("");
        return () => {
          ignore = true;
        };
      }

      fetchModel(`/user/${routeInfo.userId}`)
        .then((user) => {
          if (ignore) return;
          const fullName = `${user.first_name} ${user.last_name}`.trim();
          setUserName(fullName);
        })
        .catch(() => {
          if (ignore) return;
          setUserName("");
        });

      return () => {
        ignore = true;
      };
    }, [routeInfo.userId]);

    const contextLabel = (() => {
      if (routeInfo.view === "users") return "Users";
      if (routeInfo.view === "user") return userName || "User";
      if (routeInfo.view === "comments") {
        return userName ? `Comments of ${userName}` : "Comments";
      }
      if (routeInfo.view === "photos") {
        return userName ? `Photos of ${userName}` : "Photos";
      }
      return "";
    })();

    return (
      <AppBar className="topbar-appBar" position="absolute">
        <Toolbar>
          <Typography variant="h6" color="inherit" noWrap>
            Dang Cuong
          </Typography>

          <Box sx={{ flexGrow: 1 }} />

          <Typography
            variant="subtitle1"
            color="inherit"
            sx={{ mr: 2 }}
            noWrap
          >
            {contextLabel}
          </Typography>

          <FormControlLabel
            control={
              <Checkbox
                checked={advancedEnabled}
                onChange={(e) => setAdvancedEnabled(e.target.checked)}
                color="default"
              />
            }
            label="Enable Advanced Features"
          />
        </Toolbar>
      </AppBar>
    );
}

export default TopBar;
