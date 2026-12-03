/**
 * CityOverviewSection
 *
 * Displays city-level information including transit accessibility and diversity.
 */

import {
  Box,
  Typography,
  Paper,
  LinearProgress,
  Link,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
} from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import { CityOverview } from "@/types/college";
import { useState } from "react";
import DirectionsTransitIcon from "@mui/icons-material/DirectionsTransit";
import PeopleIcon from "@mui/icons-material/People";
import AccessibleProgressBar from "@/components/common/AccessibleProgressBar";

interface CityOverviewSectionProps {
  data?: CityOverview;
  city?: string;
  state?: string;
  brandColor?: string;
}

export default function CityOverviewSection({
  data,
  city,
  state,
  brandColor,
}: CityOverviewSectionProps) {
  const [activeTab, setActiveTab] = useState(0);
  const accentColor = brandColor || "#1976D2";

  if (!data || Object.keys(data).length === 0) {
    return null;
  }

  // Build the tab list from the data that exists, so the Diversity tab still
  // works when a city has no transit data (before, it was hard-coded to index 1)
  const tabs = [
    data.transit_accessibility ? "transit" : null,
    data.diversity ? "diversity" : null,
  ].filter(Boolean) as ("transit" | "diversity")[];
  const activeKey = tabs[activeTab] ?? tabs[0];

  const getScoreLabel = (score: number) => {
    if (score >= 75) return "Excellent";
    if (score >= 50) return "Good";
    if (score >= 25) return "Fair";
    return "Needs Improvement";
  };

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
        {city}, {state} — City Overview
      </Typography>

      <Typography
        variant="body2"
        sx={{
          color: "text.secondary",
          mb: 3,
          fontSize: "0.9375rem",
        }}
      >
        Information about the city where the college is located, including
        transit accessibility and community demographics.
      </Typography>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs
          value={tabs.indexOf(activeKey)}
          onChange={(e, v) => setActiveTab(v)}
          aria-label="City overview"
        >
          {tabs.map((key) => (
            <Tab
              key={key}
              // Connect each tab to its panel for screen readers
              id={`city-tab-${key}`}
              aria-controls={`city-tabpanel-${key}`}
              icon={
                key === "transit" ? (
                  <DirectionsTransitIcon sx={{ mr: 1 }} aria-hidden="true" />
                ) : (
                  <PeopleIcon sx={{ mr: 1 }} aria-hidden="true" />
                )
              }
              label={key === "transit" ? "Transit" : "Diversity"}
              iconPosition="start"
              sx={{ textTransform: "none" }}
            />
          ))}
        </Tabs>
      </Box>

      {/* TRANSIT TAB */}
      {/* Panels stay on the page (hidden when inactive) so the tabs'
          aria-controls always point to an element that exists */}
      {data.transit_accessibility && (
        <Box
          role="tabpanel"
          id="city-tabpanel-transit"
          aria-labelledby="city-tab-transit"
          hidden={activeKey !== "transit"}
        >
          {/* Scoring Scale Reference - shown once at top */}
          <Box
            sx={{
              p: 2,
              mb: 3,
              backgroundColor: '#F5F5F5',
              borderRadius: 1,
              borderLeft: `4px solid ${accentColor}`,
            }}
            role="complementary"
            aria-label="Scoring scale reference for transit metrics"
          >
            {/* Real heading (fixes WAVE "Possible heading") */}
            <Typography
              variant="caption"
              component="h3"
              sx={{
                m: 0,
                fontWeight: 600,
                color: 'text.secondary',
                display: 'block',
                mb: 1.5,
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              }}
            >
              Scoring Scale (0-100)
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {[
                {
                  range: '75-100',
                  label: 'Excellent',
                  color: '#1DB679',
                  desc: 'Exceeds expectations',
                },
                {
                  range: '50-74',
                  label: 'Good',
                  color: '#457B9D',
                  desc: 'Meets most expectations',
                },
                {
                  range: '25-49',
                  label: 'Fair',
                  color: '#F4A261',
                  desc: 'Below expectations',
                },
                {
                  range: '0-24',
                  label: 'Needs Improvement',
                  color: '#E63946',
                  desc: 'Significant issues',
                },
              ].map((item) => (
                <Box key={item.range} sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                  <Box
                    sx={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '2px',
                      backgroundColor: item.color,
                      flexShrink: 0,
                    }}
                    aria-hidden="true"
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'text.primary',
                      fontSize: '0.8125rem',
                    }}
                  >
                    <strong>{item.range}:</strong> {item.label} — {item.desc}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {data.transit_accessibility.overall_score !== undefined && (
            <>
              <Paper
                elevation={0}
                sx={{
                  p: 3.5,
                  mb: 3,
                  bgcolor: `${accentColor}08`,
                  borderLeft: `5px solid ${accentColor}`,
                  borderRadius: 1,
                }}
              >
                {/* Overall score: a <div> with <span>s instead of a short, big <p>,
                    so WAVE doesn't flag the number as a "Possible heading".
                    The hidden text gives screen readers context for the number. */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "flex-end",
                    gap: 2,
                    mb: 1,
                  }}
                >
                  <Box component="span" sx={visuallyHidden}>
                    Overall transit accessibility score:
                  </Box>
                  <Typography
                    variant="h3"
                    component="span"
                    sx={{
                      display: "block",
                      lineHeight: 1.2,
                      fontWeight: 700,
                      color: (theme) => {
                        const score = data.transit_accessibility?.overall_score || 0;
                        if (score >= 75) return theme.palette.success.light;
                        if (score >= 50) return theme.palette.info.light;
                        if (score >= 25) return theme.palette.warning.light;
                        return theme.palette.error.light;
                      },
                      fontSize: "2.5rem",
                    }}
                  >
                    {data.transit_accessibility?.overall_score.toFixed(1)}
                  </Typography>
                  <Typography
                    variant="body1"
                    component="span"
                    sx={{
                      display: "block",
                      fontWeight: 600,
                      color: (theme) => {
                        const score = data.transit_accessibility?.overall_score || 0;
                        if (score >= 75) return theme.palette.success.light;
                        if (score >= 50) return theme.palette.info.light;
                        if (score >= 25) return theme.palette.warning.light;
                        return theme.palette.error.light;
                      },
                      mb: 0.5,
                    }}
                  >
                    / 100
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    fontSize: "0.9375rem",
                    mb: 2,
                  }}
                >
                  {getScoreLabel(data.transit_accessibility?.overall_score || 0)}{" "}
                  public transit accessibility
                </Typography>
                {data.transit_accessibility?.source && (
                  <Link
                    href="https://transitaccessibility.kines.umich.edu/"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ fontSize: "0.8rem" }}
                  >
                    Data from {data.transit_accessibility.source}
                  </Link>
                )}
              </Paper>

              {/* Transit Metrics */}
              <Grid container spacing={2}>
                {[
                  {
                    label: "Accommodation",
                    value: data.transit_accessibility.accommodation,
                    fullDescription: "Physical accessibility of vehicles and stations (wheelchair ramps, elevators, accessible seating, ADA compliance). Higher scores indicate better wheelchair access.",
                  },
                  {
                    label: "Adjacency",
                    value: data.transit_accessibility.adjacency,
                    fullDescription: "Distance to transit stops from residences and employment centers. Higher scores indicate stops are closer and more convenient.",
                  },
                  {
                    label: "Availability",
                    value: data.transit_accessibility.availability,
                    fullDescription: "Service frequency and coverage areas. Higher scores indicate more frequent service and broader route coverage.",
                  },
                  {
                    label: "Affordability",
                    value: data.transit_accessibility.affordability,
                    fullDescription: "Cost of transit passes relative to median income. Higher scores indicate more affordable transit options.",
                  },
                  {
                    label: "Acceptability",
                    value: data.transit_accessibility.acceptability,
                    fullDescription: "Safety, cleanliness, real-time information, and system navigation ease. Higher scores indicate a more pleasant experience.",
                  },
                ].map(
                  (metric) =>
                    metric.value !== undefined && (
                      <Grid size={{ xs: 12, sm: 6, md: 4 }} key={metric.label}>
                        <Box sx={{ p: 2, border: "1px solid #E0E0E0", borderRadius: 1 }}>
                          <AccessibleProgressBar
                            value={metric.value}
                            label={metric.label}
                            fullDescription={metric.fullDescription}
                            maxValue={100}
                            ariaLabel={`${metric.label}: ${metric.value} out of 100`}
                          />
                        </Box>
                      </Grid>
                    ),
                )}
              </Grid>
            </>
          )}
        </Box>
      )}

      {/* DIVERSITY TAB */}
      {data.diversity && (
        <Box
          role="tabpanel"
          id="city-tabpanel-diversity"
          aria-labelledby="city-tab-diversity"
          hidden={activeKey !== "diversity"}
        >
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              mb: 2,
              fontSize: "0.9375rem",
            }}
          >
            Community demographics based on Census data for {city}, {state}.
          </Typography>

          {/* Diversity Data - Simple List Format for Accessibility */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 0,
            }}
          >
            {(() => {
              // Sort demographics by percentage, highest to lowest
              const demographics = [
                { label: "White", value: data.diversity.white_percentage },
                { label: "Black/African American", value: data.diversity.black_percentage },
                { label: "Hispanic/Latino", value: data.diversity.hispanic_percentage },
                { label: "Asian", value: data.diversity.asian_percentage },
                { label: "Other/Multiracial", value: data.diversity.other_percentage },
              ]
                .filter((item) => item.value !== undefined)
                .sort((a, b) => (b.value || 0) - (a.value || 0));

              return demographics.map((item, index) => (
                <Box
                  key={item.label}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    py: 1.5,
                    px: 2,
                    borderBottom: index < demographics.length - 1 ? "1px solid #E0E0E0" : "none",
                    backgroundColor: index % 2 === 0 ? "#FAFAFA" : "transparent",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.primary",
                      fontWeight: 500,
                      fontSize: "0.9375rem",
                    }}
                  >
                    {item.label}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      color: "text.primary",
                      fontSize: "0.9375rem",
                      minWidth: "50px",
                      textAlign: "right",
                    }}
                  >
                    {item.value?.toFixed(1)}%
                  </Typography>
                </Box>
              ));
            })()}
          </Box>

          {/* Summary insight */}
          <Box
            sx={{
              mt: 2.5,
              p: 2,
              backgroundColor: "#F5F5F5",
              borderRadius: 1,
              borderLeft: `4px solid ${accentColor}`,
            }}
          >
            <Typography
              variant="body2"
              sx={{
                color: "text.primary",
                fontSize: "0.9375rem",
                lineHeight: 1.6,
              }}
            >
              {(() => {
                const sorted = [
                  { label: "White", value: data.diversity.white_percentage },
                  { label: "Black/African American", value: data.diversity.black_percentage },
                  { label: "Hispanic/Latino", value: data.diversity.hispanic_percentage },
                  { label: "Asian", value: data.diversity.asian_percentage },
                  { label: "Other/Multiracial", value: data.diversity.other_percentage },
                ]
                  .filter((item) => item.value !== undefined)
                  .sort((a, b) => (b.value || 0) - (a.value || 0));

                if (sorted.length >= 2) {
                  return `The ${city} area is predominantly ${sorted[0].label?.toLowerCase()} (${sorted[0].value?.toFixed(1)}%) and ${sorted[1].label?.toLowerCase()} (${sorted[1].value?.toFixed(1)}%).`;
                }
                return "See above for demographic breakdown.";
              })()}
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
}
