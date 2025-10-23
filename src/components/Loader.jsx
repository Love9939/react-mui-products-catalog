import React from "react";
import { Box, CircularProgress, Typography } from "@mui/material";

export default function Loader({ message = "Loading...", size = 36 }) {
  return (
    <Box
      sx={{
        display: "flex",
        gap: 2,
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        p: 4,
      }}
    >
      <CircularProgress size={size} />
      <Typography variant="body1" color="textSecondary">
        {message}
      </Typography>
    </Box>
  );
}
