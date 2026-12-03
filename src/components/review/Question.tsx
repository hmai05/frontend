import {
  FormControl,
  FormGroup,
  FormControlLabel,
  FormLabel,
  FormHelperText,
  Typography,
  Stack,
  Select,
  MenuItem,
  Box,
} from "@mui/material";
import { Rating, Radio, RadioGroup, TextField, Checkbox } from "@mui/material";
import { Question } from "@/types/review_qa";
import StarIcon from "@mui/icons-material/Star";

import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { UniversitySearch } from "../common/UniversitySearch";
import { V0_COLLEGES } from "@/lib/V0Colleges";

interface ReviewQuestionProps {
  question: Question;
  onChange?: (
    questionId: string,
    value: string | number | boolean | Date | null | string[],
  ) => void;
  value?: string | number | boolean | Date | null | string[];
  error?: boolean;
  errorMessage?: string;
}

// Accessibility: shared text styles (black text, rem sizes scale with browser font settings)
const TEXT_COLOR = "#000";
const optionLabelSx = {
  "& .MuiFormControlLabel-label": {
    color: TEXT_COLOR,
    fontSize: "1.125rem",
  },
};
const inputTextSx = {
  "& .MuiInputBase-input": {
    color: TEXT_COLOR,
    fontSize: "1.125rem",
  },
  "& .MuiInputLabel-root": {
    fontSize: "1.125rem",
  },
};

// Screen reader text for each star: "1 star", "2 stars" ... "5 stars".
// The scale (1 = low, 5 = high) is explained in each question's subtext,
// and the question itself is read once as the name of the star group.
const getStarLabelText = (starValue: number) =>
  `${starValue} star${starValue !== 1 ? "s" : ""}`;

function ReviewQuestion({ question, onChange, value, error, errorMessage }: ReviewQuestionProps) {
  // Error message id, so inputs can point to it with aria-describedby
  const errorId = `${question.id}-error`;
  const hasError = Boolean(error && errorMessage);

  // Star questions: the fieldset around the stars is given role="radiogroup",
  // which screen readers announce more reliably than a plain group when
  // tabbing in.
  const isStar =
    question.type === "star-rating" || question.type === "star-rating-optional";
  const descriptionIds =
    [
      question.subtext ? `${question.id}-subtext` : null,
      hasError ? errorId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  const renderInput = (question: Question) => {
    switch (question.type) {
      case "star-rating":
      case "star-rating-optional":
        return (
          // The scale is explained in the question's subtext
          // ("Rate from 1 star (low) to 5 stars (high)"), so no Low/High labels
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{ flexWrap: "wrap" }}
          >
            <Rating
              name={question.id}
              id={question.id}
              // No ARIA label here: the surrounding fieldset is the radio
              // group, named by its <legend> (the question). One group, one
              // name, so the question isn't read twice.
              value={typeof value === "number" ? value : 0}
              onChange={(e, newValue) => onChange?.(question.id, newValue)}
              getLabelText={getStarLabelText}
              // MUI's default for "no rating chosen" is just "Empty"
              emptyLabelText="No rating selected"
              // Thin black outline for empty stars (MUI's default outline is thick)
              emptyIcon={
                <StarIcon
                  fontSize="inherit"
                  sx={{
                    fill: "none",
                    stroke: TEXT_COLOR,
                    strokeWidth: 1,
                    strokeLinejoin: "round",
                  }}
                />
              }
              sx={{
                // Bigger stars (~48px)
                fontSize: "3rem",
                // MUI's Rating defaults to gold (#faaf00). Its hidden screen-reader
                // labels ("Empty", "1 star, lowest"...) inherit that color, which is
                // what the checker flags as low contrast. Make the root black.
                color: TEXT_COLOR,
                "& .MuiRating-visuallyHidden": { color: TEXT_COLOR },
                // Empty star outline: black instead of light grey
                "& .MuiRating-iconEmpty": { color: TEXT_COLOR },
                // Filled stars: darker gold (4.2:1 on white) instead of
                // MUI's default #faaf00 (1.9:1, fails WCAG's 3:1 minimum)
                "& .MuiRating-iconFilled": { color: "#B26A00" },
                "& .MuiRating-iconHover": { color: "#B26A00" },
              }}
            />
          </Stack>
        );
      case "yes-no":
        return (
          <RadioGroup
            row
            aria-required={question.required}
            aria-labelledby={`${question.id}-label`}
            name={question.id}
            id={question.id}
            value={value || ""}
            onChange={(e) => onChange?.(question.id, e.target.value)}
          >
            <FormControlLabel
              value="yes"
              control={<Radio id={`${question.id}-yes`} />}
              label="Yes"
              sx={optionLabelSx}
            />
            <FormControlLabel
              value="no"
              control={<Radio id={`${question.id}-no`} />}
              label="No"
              sx={optionLabelSx}
            />
          </RadioGroup>
        );
      case "date-range":
        return (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <DatePicker
                label="Start Year"
                name={`${question.id}_start`}
                views={["year"]}
                format="YYYY"
                aria-describedby={`${question.id}-date-format-hint`}
                onChange={(newValue) =>
                  onChange?.(`attendance_years_start`, newValue?.year() ?? null)
                }
                sx={inputTextSx}
              />
              <DatePicker
                label="End Year"
                name={`${question.id}_end`}
                views={["year"]}
                format="YYYY"
                aria-describedby={`${question.id}-date-format-hint`}
                onChange={(newValue) =>
                  onChange?.(`attendance_years_end`, newValue?.year() ?? null)
                }
                sx={inputTextSx}
              />
            </Stack>
            <FormHelperText
              id={`${question.id}-date-format-hint`}
              sx={{ color: TEXT_COLOR, fontSize: "0.9rem", mt: 1 }}
            >
              Enter years in YYYY format (e.g., 2020)
            </FormHelperText>
          </LocalizationProvider>
        );
      case "text":
        return (
          <TextField
            name={question.id}
            id={question.id}
            label="Type your answer here..."
            aria-labelledby={`${question.id}-label`}
            required={question.required}
            // Big text box: plain <textarea>, starts 12 lines tall and grows as
            // people type, so they never have to scroll inside it.
            // We don't use MUI's `multiline` because its auto-resize version adds
            // a hidden, unlabeled <textarea> that checkers flag as "Missing form label".
            InputProps={
              question.multiline ? { inputComponent: "textarea" } : undefined
            }
            inputProps={
              question.multiline
                ? {
                    rows: 12,
                    onInput: (e: React.FormEvent<HTMLTextAreaElement>) => {
                      const el = e.currentTarget as HTMLTextAreaElement;
                      el.style.height = "auto";
                      el.style.height = `${el.scrollHeight}px`;
                    },
                  }
                : undefined
            }
            fullWidth
            placeholder={question.placeholder}
            value={value || ""}
            onChange={(e) => onChange?.(question.id, e.target.value)}
            sx={{
              ...inputTextSx,
              "& .MuiInputBase-input": {
                color: TEXT_COLOR,
                fontSize: "1.125rem",
                lineHeight: 1.6,
              },
              "& .MuiOutlinedInput-input:not(textarea)": {
                py: 2,
              },
              // Let users drag the corner to make the text box taller
              "& textarea": {
                resize: "vertical",
                minHeight: "300px",
              },
            }}
          />
        );
      case "select":
        return (
          <Select
            name={question.id}
            id={question.id}
            labelId={`${question.id}-label`}
            value={value || ""}
            onChange={(e) => onChange?.(question.id, e.target.value)}
            error={hasError}
            // The visible dropdown is what screen readers focus: tell them it
            // has an error and read the error message with it
            SelectDisplayProps={
              {
                "aria-invalid": hasError ? "true" : undefined,
                "aria-describedby": hasError ? errorId : undefined,
              } as React.HTMLAttributes<HTMLDivElement>
            }
            // Accessibility: label MUI's hidden native <input> so checkers
            // don't flag it as "Missing form label". (MUI moves an aria-label
            // onto the visible dropdown, so point to the question text instead.)
            inputProps={{ "aria-labelledby": `${question.id}-label` }}
            fullWidth
            sx={{
              color: TEXT_COLOR,
              fontSize: "1.125rem",
              "& .MuiSelect-select": { py: 2 },
            }}
          >
            <MenuItem value="" sx={{ fontSize: "1.125rem" }}>
              <em>-- Select an option --</em>
            </MenuItem>
            {question.options.map((option, index) => (
              <MenuItem key={index} value={option} sx={{ fontSize: "1.125rem" }}>
                {option}
              </MenuItem>
            ))}
          </Select>
        );
      case "multiple-choice":
        const selectedOptions = Array.isArray(value) ? value : [];
        return (
          <FormGroup>
            {question.options.map((option, index) => (
              <FormControlLabel
                key={index}
                sx={optionLabelSx}
                control={
                  <Checkbox
                    name={`${question.id}-option-${index}`}
                    checked={selectedOptions.includes(option)}
                    onChange={(e) => {
                      const nextSelections = e.target.checked
                        ? [...selectedOptions, option]
                        : selectedOptions.filter((item) => item !== option);
                      onChange?.(question.id, nextSelections);
                    }}
                  />
                }
                label={option}
              />
            ))}
          </FormGroup>
        );
      case "multi-select":
        const selectedTopics = Array.isArray(value) ? value : [];
        return (
          <Box
            aria-describedby={`${question.id}-hint`}
          >
            <FormGroup>
              {question.options.map((option, index) => (
                <FormControlLabel
                  key={index}
                  sx={optionLabelSx}
                  control={
                    <Checkbox
                      name={`${question.id}-option-${index}`}
                      checked={selectedTopics.includes(option)}
                      onChange={(e) => {
                        const nextSelections = e.target.checked
                          ? [...selectedTopics, option]
                          : selectedTopics.filter((item) => item !== option);
                        onChange?.(question.id, nextSelections);
                      }}
                    />
                  }
                  label={option}
                />
              ))}
            </FormGroup>
            {question.subtext && (
              <FormHelperText
                id={`${question.id}-hint`}
                sx={{ color: TEXT_COLOR, fontSize: "0.9rem", mt: 1 }}
              >
                {question.subtext}
              </FormHelperText>
            )}
          </Box>
        );
      case "school-select":
        const selectedCollege =
          V0_COLLEGES.find((c) => c.slug === value) || null;
        return (
          <UniversitySearch
            value={selectedCollege}
            onSelect={(college) =>
              onChange?.(question.id, college?.slug ?? null)
            }
          />
        );
      default:
        return null;
    }
  };

  return (
    <FormControl
      component="fieldset"
      // Star questions: the fieldset itself is the radio group for the stars.
      // Its name comes from the <legend> (the question) and its description
      // from the subtext, e.g. "How safe do you feel on this campus?,
      // radio group, Rate from 1 star (low) to 5 stars (high)"
      role={isStar ? "radiogroup" : undefined}
      required={question.required}
      sx={{ py: 4, "&:focus": { outline: "none" } }}
      fullWidth
      // id + tabIndex let the error summary move focus here
      id={`${question.id}-question`}
      tabIndex={-1}
      // Screen readers read the subtext (and the error, if any) as the
      // description of this question
      aria-describedby={descriptionIds}
    >
      <FormLabel
        component="legend"
        id={`${question.id}-label`}
        sx={{
          whiteSpace: "pre-line",
          // Title sits close to its subtext; if there's no subtext, leave room above the input
          mb: question.subtext ? 0 : 2.5,
          color: TEXT_COLOR,
          fontSize: "1.25rem",
          fontWeight: 600,
          lineHeight: 1.2,
          p: 0,
          // Keep the question black when focused (MUI turns it blue by default)
          "&.Mui-focused": { color: TEXT_COLOR },
        }}
      >
        {question.question}
      </FormLabel>
      {question.subtext && (
        <Typography
          variant="body2"
          id={`${question.id}-subtext`}
          // More space below the subtext separates the question from the answer
          sx={{ color: TEXT_COLOR, fontSize: "1.25rem", lineHeight: 1.3, mt: 0, mb: 3 }}
        >
          {question.subtext}
        </Typography>
      )}
      {question.helpText && (
        <FormHelperText sx={{ color: TEXT_COLOR, fontSize: "1rem", mx: 0 }}>
          {question.helpText}
        </FormHelperText>
      )}
      {renderInput(question)}
      {hasError && (
        <FormHelperText
          id={errorId}
          error
          sx={{
            fontSize: "1.125rem", // bigger, same size as the answer text
            fontWeight: 600,
            mt: 1,
            mx: 0,
            // Darker red (about 6.5:1 on white) for clear contrast
            color: "#b3261e",
            "&.Mui-error": { color: "#b3261e" },
          }}
        >
          {errorMessage}
        </FormHelperText>
      )}
    </FormControl>
  );
}

export default ReviewQuestion;
