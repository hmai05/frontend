/**
 * UniversitySummarySection
 *
 * Displays campus overview information.
 * WCAG AAA compliant: proper text sizing (min 14px body), high contrast, clear visual separation.
 *
 * Accessibility: each stat is a label/value pair, so they're marked up as a
 * description list (<dl> with <dt> label and <dd> value). Screen readers read
 * "Total Enrollment, 47,000", and WAVE no longer flags the big bold numbers
 * as "Possible heading".
 */

import { ReactNode } from "react";
import { Box, Typography, Link, Grid } from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import { UniversitySummary } from "@/types/college";
import LinkIcon from "@mui/icons-material/Link";
import GroupsIcon from "@mui/icons-material/Groups";
import SchoolIcon from "@mui/icons-material/School";
import BusinessIcon from "@mui/icons-material/Business";

interface UniversitySummaryProps {
  summary?: UniversitySummary;
  brandColor?: string;
}

// Shared styles
const labelSx = {
  fontWeight: 600,
  color: "text.secondary",
  fontSize: "0.875rem",
  textTransform: "uppercase",
  letterSpacing: 0.3,
} as const;

const valueSx = {
  m: 0, // browsers indent <dd> by default
  fontWeight: 700,
  color: "text.primary",
} as const;

// Removes default <dl> spacing so the layout looks the same as before
const dlSx = { m: 0 } as const;

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export default function UniversitySummarySection({
  summary,
  brandColor,
}: UniversitySummaryProps) {
  if (!summary) {
    return null;
  }

  const accentColor = brandColor || "#1976D2";
  const iconSx = { color: accentColor, fontSize: "1.5rem" };

  // Key stats (top row)
  const keyStats: {
    label: string;
    value?: string;
    icon: ReactNode;
    fontSize: string;
  }[] = [
    {
      label: "Total Enrollment",
      value: summary.total_enrollment
        ? summary.total_enrollment.toLocaleString()
        : undefined,
      icon: <GroupsIcon sx={iconSx} aria-hidden="true" />,
      fontSize: "1.5rem",
    },
    {
      label: "Undergraduates",
      value: summary.undergrad_enrollment
        ? summary.undergrad_enrollment.toLocaleString()
        : undefined,
      icon: <SchoolIcon sx={iconSx} aria-hidden="true" />,
      fontSize: "1.5rem",
    },
    {
      label: "School Type",
      value: summary.school_type || undefined,
      icon: <SchoolIcon sx={iconSx} aria-hidden="true" />,
      fontSize: "1rem",
    },
    {
      label: "Ownership",
      value: summary.school_ownership || undefined,
      icon: <BusinessIcon sx={iconSx} aria-hidden="true" />,
      fontSize: "1rem",
    },
  ];
  const visibleKeyStats = keyStats.filter((stat) => stat.value);

  // Student demographics
  const demo = summary.student_demographics;
  const demographics: { label: string; value?: number }[] = demo
    ? [
        { label: "White", value: demo.white_percentage },
        { label: "Black/African American", value: demo.black_percentage },
        { label: "Hispanic/Latino", value: demo.hispanic_percentage },
        { label: "Asian", value: demo.asian_percentage },
        { label: "American Indian", value: demo.american_indian_percentage },
        { label: "Multiracial", value: demo.multiracial_percentage },
        { label: "Other", value: demo.other_percentage },
        { label: "First-Generation", value: demo.first_generation_percentage },
        {
          label: "International Students",
          value: demo.international_students_percentage,
        },
        { label: "Completion Rate", value: demo.completion_rate },
      ]
    : [];
  const visibleDemographics = demographics.filter(
    (item) => item.value !== undefined,
  );

  return (
    <Box component="section" sx={{ py: 4 }}>
      <Typography
        variant="h4"
        component="h2"
        sx={{
          fontWeight: 700,
          mb: 3,
          fontSize: { xs: "1.75rem", md: "2.125rem" },
          color: "text.primary",
        }}
      >
        Campus Information
      </Typography>

      {/* Key Stats Grid - Clean, readable layout */}
      {visibleKeyStats.length > 0 && (
        <Grid container component="dl" spacing={3} sx={{ ...dlSx, mb: 3 }}>
          {visibleKeyStats.map((stat) => (
            <Grid key={stat.label} size={{ xs: 12, sm: 6, md: 3 }}>
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}
              >
                {stat.icon}
                <Typography component="dt" sx={labelSx}>
                  {stat.label}
                </Typography>
              </Box>
              <Typography
                component="dd"
                sx={{ ...valueSx, fontSize: stat.fontSize }}
              >
                {stat.value}
              </Typography>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Student Demographics - if available */}
      {visibleDemographics.length > 0 && (
        <Box sx={{ mt: 4, pt: 4, borderTop: "1px solid #E0E0E0" }}>
          <Typography
            variant="subtitle2"
            component="h3"
            sx={{
              fontWeight: 600,
              mb: 3,
              color: "text.primary",
              fontSize: "0.9375rem",
            }}
          >
            Student Demographics
          </Typography>
          <Grid container component="dl" spacing={2} sx={dlSx}>
            {visibleDemographics.map((item) => (
              <Grid key={item.label} size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography component="dt" sx={labelSx}>
                  {item.label}
                </Typography>
                <Typography
                  component="dd"
                  sx={{ ...valueSx, fontSize: "1.25rem", mt: 0.5 }}
                >
                  {formatPercent(item.value as number)}
                </Typography>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Additional Info - Left-aligned, spacious */}
      {(summary.degrees_awarded || summary.website_url) && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
            mt: 4,
            pt: 4,
            borderTop: "1px solid #E0E0E0",
          }}
        >
          {summary.degrees_awarded && summary.degrees_awarded.length > 0 && (
            <Box>
              <Typography
                variant="subtitle2"
                component="h3"
                sx={{
                  fontWeight: 600,
                  mb: 2,
                  color: "text.primary",
                  fontSize: "0.9375rem",
                }}
              >
                Degrees Offered
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "text.primary",
                  lineHeight: 1.7,
                  fontSize: "0.9375rem",
                }}
              >
                {summary.degrees_awarded.join(", ")}
              </Typography>
            </Box>
          )}

          {summary.website_url && (
            <Box>
              <Typography
                variant="subtitle2"
                component="h3"
                sx={{
                  fontWeight: 600,
                  mb: 2,
                  color: "text.primary",
                  fontSize: "0.9375rem",
                }}
              >
                Official Website
              </Typography>
              <Link
                href={summary.website_url}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1,
                  textDecoration: "none",
                  fontWeight: 500,
                  color: accentColor,
                  fontSize: "0.9375rem",
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                <LinkIcon sx={{ fontSize: "1rem" }} aria-hidden="true" />
                Visit Campus Website
                {/* Warn screen reader users that the link opens a new tab */}
                <Box component="span" sx={visuallyHidden}>
                  {" "}
                  (opens in a new tab)
                </Box>
              </Link>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}
