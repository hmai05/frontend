import { Box, Typography } from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import StarRateRoundedIcon from "@mui/icons-material/StarRateRounded";

interface StarRatingLabelBoxProps {
  rating: number;
  label: string;
}

/**
 * Get color for each rating type
 * Accessibility: Green, Safety: Red, Inclusivity: Purple
 */
const getRatingColor = (label: string): string => {
  const colorMap: Record<string, string> = {
    Accessibility: "#2E7D32",
    Safety: "#C62828",
    Inclusivity: "#9C27B0",
  };
  return colorMap[label] || "#1976D2"; // Default to blue if label doesn't match
};

export const StarRatingLabelBox = ({
  rating,
  label,
}: StarRatingLabelBoxProps) => {
  const ratingColor = getRatingColor(label);

  return (
    <Box
      sx={{
        display: "flex",
        // dt comes first in the DOM (correct reading order for screen readers);
        // column-reverse keeps the score visually on top
        flexDirection: "column-reverse",
        alignItems: "center",
      }}
    >
      {/* Term: the rating category */}
      <Typography
        component="dt"
        variant="caption"
        sx={{ color: "text.secondary" }}
      >
        {label}
      </Typography>

      {/* Description: the score (not a heading, just styled large) */}
      <Box
        component="dd"
        sx={{
          m: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "text.primary",
        }}
      >
        <StarRateRoundedIcon aria-hidden="true" sx={{ color: ratingColor }} />
        <Typography
          component="span"
          sx={{
            fontSize: "1.25rem",
            fontWeight: 800,
            lineHeight: 1,
            color: ratingColor,
          }}
        >
          {rating}
          <Box component="span" sx={visuallyHidden}>
            {" "}out of 5
          </Box>
        </Typography>
      </Box>
    </Box>
  );
};

export default StarRatingLabelBox;
