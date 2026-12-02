"use client";
import React from "react";
import {
  Box,
  Button,
  Chip,
  IconButton,
  Link as MuiLink,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import type { SxProps, Theme } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import StarIcon from "@mui/icons-material/Star";
import NextLink from "next/link";
import type {
  AccessibilityCategory,
  CategoryRating,
  CompareCollege,
  DemoKey,
  Demographics,
} from "./CompareData";

interface CompareTableProps {
  colleges: CompareCollege[];
  onRemove: (id: string) => void;
}

const muted = { color: "grayscale.main" } satisfies SxProps<Theme>;
const valueTextSx = { fontSize: "1.25rem", fontWeight: 600 } satisfies SxProps<Theme>;

/* ---------- Small value components ---------- */

// Formats "value / max". Most ratings are out of 5; the transit score is out
// of 100, so pass max=100 and decimals=1 for that one.
// The 5-point scale is shown as "5.0"; the 100-point transit scale stays "100".
function formatRating(value: number, max = 5, decimals = 2): string {
  const maxText = max === 5 ? max.toFixed(1) : String(max);
  return `${value.toFixed(decimals)} / ${maxText}`;
}

function RatingValue({
  value,
  max = 5,
  decimals = 2,
}: {
  value: number | null;
  max?: number;
  decimals?: number;
}) {
  if (value === null) {
    return <Typography sx={muted}>No ratings yet</Typography>;
  }
  return (
    <Typography sx={valueTextSx}>
      {formatRating(value, max, decimals)}
    </Typography>
  );
}

// Category rating, e.g. "4.0 / 5" with "10 contributors" underneath.
// Text only (no star icons), so it reads the same for screen readers.
function CategoryRatingValue({ rating }: { rating: CategoryRating }) {
  if (rating.score === null) {
    return <Typography sx={muted}>No ratings yet</Typography>;
  }
  return (
    <Box>
      <Typography sx={valueTextSx}>{formatRating(rating.score, 5, 1)}</Typography>
      {rating.count !== null && (
        <Typography sx={{ ...muted, fontSize: "0.9rem" }}>
          {rating.count} {rating.count === 1 ? "contributor" : "contributors"}
        </Typography>
      )}
    </Box>
  );
}

// Plain text value (school type, ownership, etc.)
function TextValue({ value }: { value: string | null }) {
  if (value === null) {
    return <Typography sx={muted}>No info yet</Typography>;
  }
  return <Typography sx={{ fontSize: "1.05rem", fontWeight: 600 }}>{value}</Typography>;
}

// Whole numbers with thousands separators (enrollment)
function CountValue({ value }: { value: number | null }) {
  if (value === null) {
    return <Typography sx={muted}>No info yet</Typography>;
  }
  return (
    <Typography sx={{ fontSize: "1.05rem", fontWeight: 600 }}>
      {value.toLocaleString("en-US")}
    </Typography>
  );
}

// Single percent (first-generation, international students)
function PercentValue({ value }: { value: number | null }) {
  if (value === null) {
    return <Typography sx={muted}>No info yet</Typography>;
  }
  return <Typography sx={valueTextSx}>{value.toFixed(1)}%</Typography>;
}

// Bulleted list (accommodations). A real <ul>/<li>, so screen readers say
// "list, 7 items" and read each item. The bullet style is set explicitly
// because CSS resets (e.g. Tailwind) remove bullets, and Safari/VoiceOver
// stops announcing a list once its bullets are removed.
function ListValue({ items }: { items: string[] | null }) {
  if (items === null) {
    return <Typography sx={muted}>No info yet</Typography>;
  }
  return (
    <Box
      component="ul"
      sx={{
        m: 0,
        pl: 3,
        listStyleType: "disc",
        listStylePosition: "outside",
        display: "inline-block", // list stays centered in the cell
        textAlign: "left", // but each line reads left to right
      }}
    >
      {items.map((item, i) => (
        <Typography
          component="li"
          key={`${i}-${item}`}
          sx={{ display: "list-item", fontSize: "1rem", fontWeight: 600, mb: 0.75 }}
        >
          {item}
        </Typography>
      ))}
    </Box>
  );
}

/* ---------- Diversity: campus vs. city ---------- */

type GroupDef = { key: DemoKey; label: string };

// Fixed order, so every row lines up across colleges.
const CAMPUS_GROUPS: GroupDef[] = [
  { key: "white", label: "White" },
  { key: "asian", label: "Asian" },
  { key: "hispanic", label: "Hispanic/Latino" },
  { key: "black", label: "Black/African American" },
  { key: "american_indian", label: "American Indian" },
  { key: "multiracial", label: "Multiracial" },
  { key: "other", label: "Other" },
];

// The city data (Census) is grouped more broadly.
const CITY_GROUPS: GroupDef[] = [
  { key: "white", label: "White" },
  { key: "asian", label: "Asian" },
  { key: "hispanic", label: "Hispanic/Latino" },
  { key: "black", label: "Black/African American" },
  { key: "mixed_other", label: "Mixed/Other" },
];

// Every group with its percent, always in the same order (not sorted by size)
// so the lists line up across colleges. A description list, so screen readers
// announce "White, 33.2%".
function DemographicsValue({
  data,
  groups,
}: {
  data: Demographics | null;
  groups: GroupDef[];
}) {
  if (data === null) {
    return <Typography sx={muted}>No info yet</Typography>;
  }
  const items = groups.map((g) => ({ label: g.label, value: data[g.key] ?? null }));
  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        mx: "auto",
        display: "grid",
        gridTemplateColumns: "auto auto",
        justifyContent: "center",
        columnGap: 2,
        rowGap: 0.5,
        alignItems: "baseline",
      }}
    >
      {items.map((item) => (
        <React.Fragment key={item.label}>
          <Typography component="dt" sx={{ fontWeight: 600, textAlign: "left" }}>
            {item.label}
          </Typography>
          <Typography
            component="dd"
            sx={
              item.value === null
                ? { ...muted, m: 0, textAlign: "right" }
                : { m: 0, fontWeight: 700, fontSize: "1.1rem", textAlign: "right" }
            }
          >
            {item.value === null ? "Not reported" : `${item.value.toFixed(1)}%`}
          </Typography>
        </React.Fragment>
      ))}
    </Box>
  );
}

/* ---------- Overview (always visible) ---------- */

// Star, colored score, label underneath. No box, no background.
function OverviewBox({ college }: { college: CompareCollege }) {
  const items = [
    { label: "Accessibility", value: college.ratings.ally_overall, color: "#2e7d32" },
    { label: "Safety", value: college.ratings.safety_overall, color: "#b3261e" },
    { label: "Inclusivity", value: college.ratings.inclusivity_overall, color: "#8e24aa" },
  ];

  return (
    <Box
      component="section"
      aria-label={`Overview for ${college.name}`}
      sx={{
        px: 1,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "space-around",
        alignItems: "flex-start",
        gap: 2,
      }}
    >
      {items.map((item) => (
        <Box
          key={item.label}
          role="group"
          aria-label={
            item.value === null
              ? `${item.label}: no ratings yet`
              : `${item.label}: ${item.value.toFixed(2)} out of 5`
          }
          sx={{ textAlign: "center" }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.5,
              color: item.value === null ? "grayscale.main" : item.color,
            }}
          >
            <StarIcon aria-hidden="true" sx={{ fontSize: "1.75rem" }} />
            <Typography
              component="span"
              sx={{ fontWeight: 700, fontSize: "1.75rem", lineHeight: 1 }}
            >
              {item.value === null ? "N/A" : item.value.toFixed(2)}
            </Typography>
          </Box>
          <Typography sx={{ ...muted, fontSize: "0.95rem", mt: 0.5 }}>
            {item.label}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

/* ---------- Table layout styles ---------- */

// Left column: the row names
const rowLabelSx = {
  fontWeight: 700,
  fontSize: "1rem",
  verticalAlign: "middle",
  width: { xs: 140, md: "22%" },
} satisfies SxProps<Theme>;

// College columns: everything centered
const valueCellSx = {
  textAlign: "center",
  verticalAlign: "middle",
  py: 3,
} satisfies SxProps<Theme>;

/* ---------- Sections and rows ---------- */

interface RowDef {
  key: string;
  label: string;
  render: (c: CompareCollege) => React.ReactNode;
}

interface SectionDef {
  key: string;
  label: string; // used for both the chip and the section heading band
  description?: string; // short always-visible note under the heading band
  rows: RowDef[];
}

// A row showing one accessibility category rating for each college.
function ratingRow(key: AccessibilityCategory, label: string): RowDef {
  return {
    key,
    label,
    render: (c) => <CategoryRatingValue rating={c.accessibility_ratings[key]} />,
  };
}

// Hides text visually but keeps it for screen readers
const visuallyHidden = {
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  border: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
} satisfies SxProps<Theme>;

// The chips are built from this list, in this order. Add or remove rows here.
const SECTIONS: SectionDef[] = [
  {
    key: "general",
    label: "General information",
    rows: [
      { key: "school_type", label: "School type", render: (c) => <TextValue value={c.school_type} /> },
      { key: "total_enrollment", label: "Total enrollment", render: (c) => <CountValue value={c.total_enrollment} /> },
      { key: "undergraduate", label: "Undergraduate", render: (c) => <CountValue value={c.undergraduate_enrollment} /> },
      { key: "ownership", label: "Ownership", render: (c) => <TextValue value={c.ownership} /> },
      { key: "degrees_offered", label: "Degrees offered", render: (c) => <TextValue value={c.degrees_offered} /> },
      {
        // From the CeDaR database (accessibility_info.accommodations_provided)
        key: "accommodations",
        label: "Available accommodations",
        render: (c) => <ListValue items={c.accommodations} />,
      },
    ],
  },
  {
    key: "accessibility",
    label: "Accessibility",
    rows: [
      ratingRow("disability_services", "Disability Services"),
      ratingRow("physical_accessibility", "Physical Accessibility"),
      ratingRow("accessible_housing", "Accessible Housing"),
      ratingRow("digital_accessibility", "Digital Accessibility"),
      ratingRow("academic_accommodations", "Academic Accommodations"),
    ],
  },
  {
    key: "transit",
    label: "Transit",
    rows: [
      {
        // City-level score out of 100
        key: "transit_score",
        label: "Transit score (city-level)",
        render: (c) => <RatingValue value={c.transit_score} max={100} decimals={1} />,
      },
    ],
  },
  {
    key: "diversity",
    label: "Diversity",
    description:
      "Campus level is the percent of students. City level is the percent of people living in the city.",
    rows: [
      {
        key: "diversity_campus",
        label: "Campus level",
        render: (c) => <DemographicsValue data={c.campus_demographics} groups={CAMPUS_GROUPS} />,
      },
      {
        key: "diversity_city",
        label: "City level",
        render: (c) => <DemographicsValue data={c.city_demographics} groups={CITY_GROUPS} />,
      },
      {
        key: "first_gen",
        label: "First-generation students (campus level)",
        render: (c) => <PercentValue value={c.first_generation_pct} />,
      },
      {
        key: "international",
        label: "International students (campus level)",
        render: (c) => <PercentValue value={c.international_pct} />,
      },
      {
        key: "diversity_link",
        label: "More information",
        render: (c) => (
          <MuiLink
            component={NextLink}
            href={c.diversity_url}
            underline="hover"
            sx={{ fontWeight: 600 }}
          >
            View diversity information
            <Box component="span" sx={visuallyHidden}>
              {` for ${c.name}`}
            </Box>
          </MuiLink>
        ),
      },
    ],
  },
];

// Which chips are on when the page first loads
const DEFAULT_SELECTED = ["general"];

// Bold, high-contrast chip text for readability
const chipSx = (active: boolean): SxProps<Theme> => ({
  fontWeight: 700,
  fontSize: "0.9rem",
  "& .MuiChip-label": { fontWeight: 700 },
  ...(active ? {} : { color: "text.primary", borderColor: "text.primary" }),
  "&:focus-visible": {
    outline: "2px solid",
    outlineColor: "primary.main",
    outlineOffset: "2px",
  },
});

/* ---------- Main component ---------- */

export default function CompareTable({ colleges, onRemove }: CompareTableProps) {
  // Which sections are currently shown.
  // (Hooks must stay above the early return below.)
  const [selected, setSelected] = React.useState<string[]>(DEFAULT_SELECTED);
  // Screen reader message after "Clear all filters"
  const [announcement, setAnnouncement] = React.useState("");

  if (colleges.length === 0) {
    return (
      <Typography sx={{ ...muted, mt: 4 }}>
        Select a college to start comparing.
      </Typography>
    );
  }

  // Turns off every filter chip
  const clearFilters = () => {
    setSelected([]);
    setAnnouncement("All filters cleared.");
  };

  const toggle = (key: string) => {
    setAnnouncement("");
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  // Keep sections in their defined order, not click order
  const visibleSections = SECTIONS.filter((s) => selected.includes(s.key));

  return (
    <>
      {/* Filter chips: one control, one chip per section */}
      <Box sx={{ mt: 3 }}>
        <Typography id="compare-show-label" sx={{ fontWeight: 700, mb: 1 }}>
          Show:
        </Typography>
        <Box
          role="group"
          aria-labelledby="compare-show-label"
          sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}
        >
          {SECTIONS.map((section) => {
            const active = selected.includes(section.key);
            return (
              <Chip
                key={section.key}
                label={section.label}
                clickable
                onClick={() => toggle(section.key)}
                color={active ? "primary" : "default"}
                variant={active ? "filled" : "outlined"}
                aria-pressed={active}
                sx={chipSx(active)}
              />
            );
          })}
          {/* Text-style button, same size as the chips */}
          <Button
            variant="text"
            onClick={clearFilters}
            // Visible text is "Clear All"; screen readers hear the fuller name
            aria-label="Clear all filters"
            startIcon={<CloseIcon aria-hidden="true" />}
            sx={{
              minWidth: 0,
              height: 32, // same height as the chips
              px: 1,
              fontSize: "0.9rem",
              fontWeight: 700,
              textTransform: "none",
              color: "text.secondary", // gray, still meets 4.5:1 contrast on white
              "& .MuiButton-startIcon": { mr: 1 },
              "&:hover": { bgcolor: "transparent", color: "text.primary", textDecoration: "underline" },
              "&:focus-visible": {
                outline: "2px solid",
                outlineColor: "primary.main",
                outlineOffset: "2px",
              },
            }}
          >
            Clear All
          </Button>
        </Box>
        {/* Announces "All filters cleared" to screen readers */}
        <Box role="status" sx={visuallyHidden}>
          {announcement}
        </Box>
      </Box>

      <TableContainer sx={{ mt: 2, overflowX: "auto" }}>
        <Table
          sx={{
            tableLayout: "fixed", // equal-width college columns
            minWidth: 600,
            "& th, & td": {
              border: "1px solid",
              borderColor: "divider",
            },
          }}
        >
          {/* Table name for screen readers (better supported than aria-label) */}
          <Box component="caption" sx={visuallyHidden}>
            College comparison. Each column is a college, each row is a detail.
          </Box>
          <TableHead>
            <TableRow>
              <TableCell scope="col" sx={{ ...rowLabelSx, fontSize: "1.1rem" }}>
                Colleges
              </TableCell>
              {colleges.map((college) => (
                <TableCell
                  key={college.id}
                  scope="col"
                  sx={{
                    position: "relative",
                    textAlign: "center",
                    verticalAlign: "middle",
                    px: 5, // leaves room for the remove button
                    py: 2.5,
                  }}
                >
                  <MuiLink
                    component={NextLink}
                    href={`/colleges/${college.slug}`}
                    underline="hover"
                    sx={{ fontWeight: 700, fontSize: "1.1rem" }}
                  >
                    {college.name}
                  </MuiLink>
                  <Typography sx={muted}>
                    {[college.city, college.state].filter(Boolean).join(", ")}
                  </Typography>
                  {college.university_type && (
                    <Typography
                      sx={{ ...muted, fontStyle: "italic", fontSize: "0.95rem", mt: 0.5 }}
                    >
                      {college.university_type}
                    </Typography>
                  )}
                  {/* Remove button comes LAST in the code (it still shows in the
                      top-right corner). Screen readers repeat the column header
                      when moving between columns, so the college name is heard
                      first instead of "Remove ... button". */}
                  <IconButton
                    size="small"
                    onClick={() => onRemove(college.id)}
                    aria-label={`Remove ${college.name}, ${college.city} from comparison`}
                    sx={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      "&:focus-visible": {
                        outline: "2px solid",
                        outlineColor: "primary.main",
                        outlineOffset: "2px",
                      },
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {/* Overview: always visible, right under the college names */}
            <TableRow>
              <TableCell component="th" scope="row" sx={rowLabelSx}>
                Overview
              </TableCell>
              {colleges.map((c) => (
                <TableCell key={c.id} sx={{ ...valueCellSx, verticalAlign: "top" }}>
                  <OverviewBox college={c} />
                </TableCell>
              ))}
            </TableRow>

            {visibleSections.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={colleges.length + 1}
                  sx={{ ...muted, py: 3, textAlign: "center" }}
                >
                  Pick a category above to see more details.
                </TableCell>
              </TableRow>
            )}
          </TableBody>

          {/* One <tbody> per selected section. The heading band is a
              "rowgroup" header, so screen readers can announce which section
              (e.g. "General information") a row belongs to. */}
          {visibleSections.map((section) => (
            <TableBody key={section.key}>
              <TableRow>
                <TableCell
                  component="th"
                  scope="rowgroup"
                  colSpan={colleges.length + 1}
                  sx={{
                    bgcolor: "grayscale.light",
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    textAlign: "left",
                    py: 1.5,
                  }}
                >
                  {section.label}
                  {section.description && (
                    <Typography
                      component="span"
                      sx={{ display: "block", fontWeight: 400, fontSize: "0.95rem", mt: 0.5 }}
                    >
                      {section.description}
                    </Typography>
                  )}
                </TableCell>
              </TableRow>
              {section.rows.map((row) => (
                <TableRow key={row.key}>
                  <TableCell component="th" scope="row" sx={rowLabelSx}>
                    {row.label}
                  </TableCell>
                  {colleges.map((c) => (
                    <TableCell key={c.id} sx={valueCellSx}>
                      {row.render(c)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          ))}
        </Table>
      </TableContainer>
    </>
  );
}
