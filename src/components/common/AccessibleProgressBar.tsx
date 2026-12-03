import React, { useId } from 'react';
import { Box, Typography, LinearProgress, useTheme } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import InfoIcon from '@mui/icons-material/Info';

interface AccessibleProgressBarProps {
  value: number;
  label: string;
  fullDescription?: string;    // Full explanation of what this metric means
  description?: string;        // Short description
  hidePercentage?: boolean;
  maxValue?: number;
  ariaLabel?: string;          // For screen readers
  // Heading level for the metric title. Default h3 fits under a section's h2.
  headingLevel?: 'h3' | 'h4' | 'h5' | 'h6';
}

const getStatusIcon = (value: number) => {
  if (value >= 75) return <CheckCircleIcon />;
  if (value >= 50) return <InfoIcon />;
  if (value >= 25) return <WarningIcon />;
  return <ErrorIcon />;
};

const getStatusLabel = (value: number): string => {
  if (value >= 75) return 'Excellent';
  if (value >= 50) return 'Good';
  if (value >= 25) return 'Fair';
  return 'Needs Improvement';
};

const getStatusColor = (value: number): 'success' | 'warning' | 'error' | 'info' => {
  if (value >= 75) return 'success';
  if (value >= 50) return 'info';
  if (value >= 25) return 'warning';
  return 'error';
};

export default function AccessibleProgressBar({
  value,
  label,
  fullDescription,
  description,
  hidePercentage = false,
  maxValue = 100,
  ariaLabel,
  headingLevel = 'h3',
}: AccessibleProgressBarProps) {
  const theme = useTheme();
  const status = getStatusLabel(value);
  const statusColor = getStatusColor(value);
  const icon = getStatusIcon(value);

  // Unique ids for this card, so aria-describedby always points to a real element.
  // (Before, it pointed to `${label}-description`, an id that didn't exist,
  // which WAVE reported as "Broken ARIA reference".)
  const uid = useId();
  const descriptionId = `${uid}-description`;
  const descriptionText = fullDescription || description;

  // Build aria-label for screen readers
  const screenReaderLabel = ariaLabel || `${label}: ${value} out of ${maxValue}, ${status}`;

  // Get darker text color for status badge to meet contrast requirements
  const getStatusTextColor = (color: 'success' | 'warning' | 'error' | 'info'): string => {
    return theme.palette[color].dark;
  };

  return (
    <Box sx={{ mb: 2 }}>
      {/* Header: Label + Status Badge */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75, flexWrap: 'wrap' }}>
        {/* Real heading so screen reader users can jump between metrics
            (fixes WAVE "Possible heading") */}
        <Typography
          variant="body2"
          component={headingLevel}
          sx={{
            fontWeight: 600,
            color: 'text.primary',
            flex: 1,
            minWidth: '150px',
            fontSize: '0.9375rem', // 15px for better visibility
            m: 0,
          }}
        >
          {label}
        </Typography>

        {/* Status Badge with icon + text - darker colors for accessibility.
            Plain text instead of role="img", so screen readers read the visible
            word, with "Status:" added as hidden text. */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            px: 1.5,
            py: 0.5,
            borderRadius: 1,
            backgroundColor: theme.palette[statusColor].light + '20', // 20% opacity background
            border: `2px solid ${theme.palette[statusColor].main}`,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              color: getStatusTextColor(statusColor),
              fontSize: '1.1rem',
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            {icon}
          </Box>
          <Typography
            component="span"
            variant="body2"
            sx={{
              fontWeight: 700,
              color: getStatusTextColor(statusColor),
              fontSize: '0.875rem', // 14px - meets WCAG minimum
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            <Box component="span" sx={visuallyHidden}>
              Status:{' '}
            </Box>
            {status}
          </Typography>
        </Box>
      </Box>

      {/* Description - full explanation if given, otherwise the short one */}
      {descriptionText && (
        <Typography
          id={descriptionId}
          variant="body2"
          sx={{
            display: 'block',
            color: 'text.primary',
            fontSize: '0.875rem', // 14px minimum WCAG standard
            fontWeight: 500,
            mb: 1,
            lineHeight: fullDescription ? 1.6 : undefined,
          }}
        >
          {descriptionText}
        </Typography>
      )}

      {/* Progress Bar + Number */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ flex: 1 }}>
          <LinearProgress
            variant="determinate"
            value={(value / maxValue) * 100}
            aria-label={screenReaderLabel}
            aria-valuenow={value}
            aria-valuemin={0}
            aria-valuemax={maxValue}
            // Only reference the description when it is actually on the page
            aria-describedby={descriptionText ? descriptionId : undefined}
            sx={{
              height: 10,
              borderRadius: 1,
              backgroundColor: '#E0E0E0',
              '& .MuiLinearProgress-bar': {
                backgroundColor: theme.palette[statusColor].main,
                borderRadius: 1,
              },
            }}
          />
        </Box>
        {!hidePercentage && (
          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              color: 'text.primary',
              minWidth: '50px',
              textAlign: 'right',
              fontSize: '0.875rem',
            }}
          >
            {/* aria-label isn't allowed on plain text, so show "70/100" visually
                and give screen readers "70 out of 100" as hidden text */}
            <span aria-hidden="true">
              {value}/{maxValue}
            </span>
            <Box component="span" sx={visuallyHidden}>
              {value} out of {maxValue}
            </Box>
          </Typography>
        )}
      </Box>
    </Box>
  );
}
