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
import { Box, Typography, Link, Grid, Tooltip } from "@mui/material";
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

type Demographics = NonNullable<UniversitySummary["student_demographics"]>;

// Each group keeps the same color on every college page, whatever its size.
const ETHNICITY_GROUPS: {
  key: keyof Demographics;
  label: string;
  color: string;
}[] = [
  { key: "white_percentage", label: "White", color: "#257de0" },
  { key: "asian_percentage", label: "Asian", color: "#f47230" },
  { key: "hispanic_percentage", label: "Hispanic/Latino", color: "#00b894" },
  { key: "multiracial_percentage", label: "Multiracial", color: "#f2a600" },
  {
    key: "black_percentage",
    label: "Black/African American",
    color: "#ee7fac",
  },
  { key: "other_percentage", label: "Other", color: "#6a4ce2" },
  {
    key: "american_indian_percentage",
    label: "American Indian",
    color: "#ec4647",
  },
];

const TRACK_COLOR = "#EEEEEE";

const sectionLabelSx = {
  fontWeight: 600,
  color: "text.secondary",
  fontSize: "0.8125rem",
  textTransform: "uppercase",
  letterSpacing: 0.4,
  mb: 1.5,
} as const;

function EthnicityBreakdown({ demographics }: { demographics: Demographics }) {
  const groups = ETHNICITY_GROUPS.map((g) => ({
    ...g,
    value: demographics[g.key],
  }))
    .filter((g): g is typeof g & { value: number } => g.value !== undefined)
    .sort((a, b) => b.value - a.value);

  if (groups.length === 0) return null;

  const reported = groups.reduce((sum, g) => sum + g.value, 0);
  const notReported = Math.max(0, 100 - reported);
  const legend = [
    ...groups,
    ...(notReported >= 0.1
      ? [
          {
            key: "not_reported",
            label: "Not reported",
            color: TRACK_COLOR,
            value: notReported,
          },
        ]
      : []),
  ];

  return (
    <Box>
      <Typography component="h4" sx={sectionLabelSx}>
        Race &amp; Ethnicity
      </Typography>

      {/* Stacked bar: segments separated by 2px gaps, unreported share is the empty track */}
      <Box
        role="img"
        aria-label={legend
          .map((g) => `${g.label} ${g.value.toFixed(1)}%`)
          .join(", ")}
        sx={{
          display: "flex",
          gap: "2px",
          height: 12,
          borderRadius: 1,
          overflow: "hidden",
          bgcolor: TRACK_COLOR,
        }}
      >
        {groups.map((g) => (
          <Tooltip
            key={g.key}
            title={`${g.label}: ${g.value.toFixed(1)}%`}
            arrow
            placement="top"
          >
            <Box
              sx={{
                width: `${g.value}%`,
                bgcolor: g.color,
                flexShrink: 0,
                "&:hover": { opacity: 0.8 },
              }}
            />
          </Tooltip>
        ))}
      </Box>

      {/* Legend: highest to lowest, filling top to bottom, then left to right */}
      <Box
        component="dl"
        aria-label="Race and ethnicity breakdown"
        sx={{
          m: 0,
          mt: 2,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gridTemplateRows: {
            sm: `repeat(${Math.ceil(legend.length / 2)}, auto)`,
          },
          gridAutoFlow: { xs: "row", sm: "column" },
          columnGap: 5,
          rowGap: 1,
        }}
      >
        {legend.map((g) => (
          <Box
            key={g.key}
            sx={{ display: "flex", alignItems: "center", gap: 1.25 }}
          >
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                bgcolor: g.color,
                flexShrink: 0,
                boxShadow:
                  g.color === TRACK_COLOR ? "inset 0 0 0 1px #C2C2C2" : "none",
              }}
              aria-hidden="true"
            />
            <Typography
              component="dt"
              sx={{ flex: 1, fontSize: "0.9375rem", color: "text.secondary" }}
            >
              {g.label}
            </Typography>
            <Typography
              component="dd"
              sx={{
                m: 0,
                fontSize: "0.9375rem",
                fontWeight: 600,
                color: "text.primary",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatPercent(g.value)}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function PercentMeter({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          mb: 1,
        }}
      >
        <Typography
          component="dt"
          sx={{ fontSize: "0.9375rem", color: "text.secondary" }}
        >
          {label}
        </Typography>
        <Typography
          component="dd"
          sx={{
            m: 0,
            fontSize: "1.125rem",
            fontWeight: 700,
            color: "text.primary",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatPercent(value)}
        </Typography>
      </Box>
      {/* Visual only: the dt/dd above already give screen readers the value */}
      <Box
        aria-hidden="true"
        sx={{
          height: 6,
          borderRadius: 1,
          bgcolor: TRACK_COLOR,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            width: `${clamped}%`,
            height: "100%",
            bgcolor: color,
            borderRadius: 1,
          }}
        />
      </Box>
    </Box>
  );
}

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
  const meters = demo
    ? [
        { label: "First-generation", value: demo.first_generation_percentage },
        {
          label: "International students",
          value: demo.international_students_percentage,
        },
        { label: "Completion rate", value: demo.completion_rate },
      ].filter(
        (m): m is { label: string; value: number } => m.value !== undefined,
      )
    : [];
  const hasEthnicity =
    !!demo && ETHNICITY_GROUPS.some((g) => demo[g.key] !== undefined);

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
      {demo && (hasEthnicity || meters.length > 0) && (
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
          <EthnicityBreakdown demographics={demo} />

          {meters.length > 0 && (
            <Grid
              container
              component="dl"
              spacing={{ xs: 3, md: 4 }}
              sx={{ ...dlSx, mt: hasEthnicity ? 4 : 0 }}
            >
              {meters.map((m) => (
                <Grid key={m.label} size={{ xs: 12, md: 4 }}>
                  <PercentMeter
                    label={m.label}
                    value={m.value}
                    color={accentColor}
                  />
                </Grid>
              ))}
            </Grid>
          )}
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
